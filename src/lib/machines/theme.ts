import { createMachine, type MachineInstance } from '../fsm';

export type ThemeState = 'dark' | 'light';
export type ThemeSource = 'system' | 'user';

export type ThemeContext = {
	source: ThemeSource;
};

export type ThemeEvent =
	| { type: 'TOGGLE' }
	| { type: 'SET'; theme: ThemeState; source?: ThemeSource }
	| { type: 'SYSTEM_CHANGE'; theme: ThemeState }
	| { type: 'STORAGE_SYNC'; theme: ThemeState | null };

export const THEME_STORAGE_KEY = 'theme';

export const THEME_COLORS: Record<ThemeState, string> = {
	dark: '#070B14',
	light: '#F4F4F0',
};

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

function resolveSystemTheme(): ThemeState {
	if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
	return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function initThemeMachine(): MachineInstance<ThemeState, ThemeEvent, ThemeContext> {
	const root = document.documentElement;
	const toggleBtn = document.getElementById('themeToggle');
	const stored = readStoredTheme();
	const initialSource: ThemeSource = stored ? 'user' : 'system';
	const initialState: ThemeState =
		stored ?? (root.dataset.theme === 'light' || root.dataset.theme === 'dark' ? root.dataset.theme : resolveSystemTheme());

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
			SYSTEM_CHANGE: (ctx, event) => {
				if (ctx.source !== 'system') return;
				return { state: event.theme };
			},
			STORAGE_SYNC: (_ctx, event) => {
				if (event.theme) {
					return { state: event.theme, context: { source: 'user' } };
				}
				return { state: resolveSystemTheme(), context: { source: 'system' } };
			},
		},
		onChange(state) {
			root.dataset.theme = state;
			document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[state]);

			if (toggleBtn) {
				const next = state === 'dark' ? 'light' : 'dark';
				toggleBtn.setAttribute('aria-pressed', String(state === 'light'));
				toggleBtn.setAttribute('aria-label', `Switch to ${next} colour theme`);
				toggleBtn.setAttribute('title', `Switch to ${next} theme`);
			}
		},
	});

	toggleBtn?.addEventListener('click', () => machine.send({ type: 'TOGGLE' }));

	const mq = window.matchMedia?.('(prefers-color-scheme: light)');
	mq?.addEventListener?.('change', (e) => {
		machine.send({ type: 'SYSTEM_CHANGE', theme: e.matches ? 'light' : 'dark' });
	});

	window.addEventListener('storage', (e) => {
		if (e.key !== THEME_STORAGE_KEY) return;
		const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
		machine.send({ type: 'STORAGE_SYNC', theme: next });
	});

	return machine;
}
