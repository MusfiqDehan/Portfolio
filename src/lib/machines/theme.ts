import { createMachine, type MachineInstance } from '../fsm';

export type ThemeState = 'dark' | 'light';
export type ThemeSource = 'clock' | 'user' | 'url';

export type ThemeContext = {
	source: ThemeSource;
};

export type ThemeEvent =
	| { type: 'TOGGLE' }
	| { type: 'SET'; theme: ThemeState; source?: ThemeSource }
	| { type: 'CLOCK_TICK'; theme: ThemeState }
	| { type: 'RESET_AUTO' }
	| { type: 'STORAGE_SYNC'; theme: ThemeState | null };

export const THEME_STORAGE_KEY = 'theme';

export const THEME_COLORS: Record<ThemeState, string> = {
	dark: '#0A1417',
	light: '#F6F2E9',
};

function readUrlTheme(): ThemeState | null {
	try {
		const raw = new URLSearchParams(window.location.search).get('theme');
		if (raw === 'light' || raw === 'day') return 'light';
		if (raw === 'dark' || raw === 'night') return 'dark';
		return null;
	} catch {
		return null;
	}
}

function readStoredTheme(): ThemeState | null {
	try {
		const raw = localStorage.getItem(THEME_STORAGE_KEY);
		return raw === 'light' || raw === 'dark' ? raw : null;
	} catch {
		return null;
	}
}

function writeStoredTheme(theme: ThemeState): void {
	try {
		localStorage.setItem(THEME_STORAGE_KEY, theme);
	} catch {}
}

function clearStoredTheme(): void {
	try {
		localStorage.removeItem(THEME_STORAGE_KEY);
	} catch {}
}

/** Local-clock circadian default: Day (light) 06:00-17:59, Night (dark) 18:00-05:59. */
export function resolveClockTheme(now: Date = new Date()): ThemeState {
	const hour = now.getHours();
	return hour >= 6 && hour < 18 ? 'light' : 'dark';
}

export function initThemeMachine(): MachineInstance<ThemeState, ThemeEvent, ThemeContext> {
	const root = document.documentElement;
	const toggleBtn = document.getElementById('themeToggle');
	const autoBtn = document.getElementById('themeAuto');
	const autoStatus = autoBtn?.querySelector('[data-auto-status]');

	const urlTheme = readUrlTheme();
	const stored = readStoredTheme();
	const initialSource: ThemeSource = urlTheme ? 'url' : stored ? 'user' : 'clock';
	const initialState: ThemeState =
		urlTheme ??
		stored ??
		(root.dataset.theme === 'light' || root.dataset.theme === 'dark' ? root.dataset.theme : resolveClockTheme());

	const machine = createMachine<ThemeState, ThemeEvent, ThemeContext>({
		id: 'theme',
		initial: initialState,
		context: { source: initialSource },
		element: toggleBtn,
		states: {
			dark: {
				on: {
					TOGGLE: () => ({
						state: 'light',
						context: { source: 'user' },
						effect: () => writeStoredTheme('light'),
					}),
				},
			},
			light: {
				on: {
					TOGGLE: () => ({
						state: 'dark',
						context: { source: 'user' },
						effect: () => writeStoredTheme('dark'),
					}),
				},
			},
		},
		on: {
			SET: (_ctx, event) => {
				const source = event.source ?? 'user';
				return {
					state: event.theme,
					context: { source },
					effect: source === 'user' ? () => writeStoredTheme(event.theme) : undefined,
				};
			},
			CLOCK_TICK: (ctx, event) => {
				if (ctx.source !== 'clock') return;
				return { state: event.theme };
			},
			RESET_AUTO: () => ({
				state: resolveClockTheme(),
				context: { source: 'clock' },
				effect: () => clearStoredTheme(),
			}),
			STORAGE_SYNC: (_ctx, event) => {
				if (event.theme) {
					return { state: event.theme, context: { source: 'user' } };
				}
				return { state: resolveClockTheme(), context: { source: 'clock' } };
			},
		},
		onChange(state, ctx, event) {
			if (event.type === 'RESET_AUTO' || event.type === 'TOGGLE' || event.type === 'SET' && event.source !== 'url') {
				const url = new URL(window.location.href);
				if (url.searchParams.has('theme')) {
					url.searchParams.delete('theme');
					history.replaceState(history.state, '', url);
				}
			}
			root.dataset.theme = state;
			root.dataset.themeSource = ctx.source;
			document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[state]);

			const modeName = state === 'light' ? 'Day' : 'Night';
			const nextName = state === 'light' ? 'Night' : 'Day';
			const auto = ctx.source === 'clock';
			const hint = `${modeName} mode${auto ? ' (local time)' : ''}. Switch to ${nextName} mode. Shift+click for automatic mode.`;
			autoBtn?.setAttribute('aria-pressed', String(auto));
			if (autoStatus) autoStatus.textContent = auto ? 'On' : 'Off';
			if (toggleBtn) {
				toggleBtn.setAttribute('aria-pressed', String(state === 'light'));
				toggleBtn.setAttribute('aria-description', hint);
				toggleBtn.setAttribute('title', hint);
			}

			window.dispatchEvent(new CustomEvent('theme:change', { detail: { theme: state, source: ctx.source } }));
		},
	});

	autoBtn?.addEventListener('click', () => {
		if (machine.getContext().source === 'clock') {
			machine.send({ type: 'SET', theme: machine.getState() });
		} else {
			machine.send({ type: 'RESET_AUTO' });
		}
	});

	toggleBtn?.addEventListener('click', (e) => {
		if (e.shiftKey) {
			machine.send({ type: 'RESET_AUTO' });
		} else {
			machine.send({ type: 'TOGGLE' });
		}
	});

	// Re-check local time every minute when in automatic clock mode.
	window.setInterval(() => {
		if (machine.getContext().source === 'clock') {
			machine.send({ type: 'CLOCK_TICK', theme: resolveClockTheme() });
		}
	}, 60_000);

	window.addEventListener('storage', (e) => {
		if (e.key !== THEME_STORAGE_KEY) return;
		const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
		machine.send({ type: 'STORAGE_SYNC', theme: next });
	});

	return machine;
}
