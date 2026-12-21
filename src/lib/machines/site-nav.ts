import { createMachine, type MachineInstance } from '../fsm';

export type NavIndicatorState = 'hidden' | 'anchored' | 'tracking';

export type NavIndicatorContext = {
	activeLink: HTMLElement | null;
	hoveredLink: HTMLElement | null;
	focusedLink: HTMLElement | null;
};

export type NavIndicatorEvent =
	| { type: 'HOVER_ENTER'; link: HTMLElement }
	| { type: 'HOVER_LEAVE' }
	| { type: 'FOCUS_IN'; link: HTMLElement }
	| { type: 'FOCUS_OUT'; relatedTarget: EventTarget | null }
	| { type: 'MEASURE' };

export type ScrollNavState = 'at-top' | 'stuck';

export type ScrollNavContext = {
	scrollY: number;
	progress: number;
};

export type ScrollNavEvent = { type: 'SCROLL'; scrollY: number; maxScroll: number };

function initMobileNav() {
	const menu = document.querySelector<HTMLDetailsElement>('#mobileNav');
	if (!menu) return;

	// Keep the native disclosure usable before hydration and without JS.
	const machine = createMachine<'closed' | 'open', { type: 'OPEN' } | { type: 'CLOSE' }, {}>({
		id: 'mobileNav',
		element: menu,
		initial: menu.open ? 'open' : 'closed',
		context: {},
		states: { closed: {}, open: {} },
		on: {
			OPEN: () => 'open',
			CLOSE: () => 'closed',
		},
		onChange(state) {
			if (menu.open !== (state === 'open')) menu.open = state === 'open';
		},
	});

	const close = () => {
		if (menu.open) machine.send({ type: 'CLOSE' });
	};
	const dismissOutside = (event: Event) => {
		if (event.target instanceof Node && !menu.contains(event.target)) close();
	};
	menu.addEventListener('toggle', () => machine.send({ type: menu.open ? 'OPEN' : 'CLOSE' }));
	menu.querySelector('nav')?.addEventListener('click', (event) => {
		if (event.target instanceof Element && event.target.closest('a')) close();
	});
	document.addEventListener('pointerdown', dismissOutside);
	document.addEventListener('focusin', dismissOutside);
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape' && menu.open) {
			close();
			menu.querySelector('summary')?.focus();
		}
	});
	window.matchMedia('(min-width: 62rem)').addEventListener('change', close);
}

function resolveIndicatorState(ctx: NavIndicatorContext): NavIndicatorState {
	if (ctx.hoveredLink || ctx.focusedLink) return 'tracking';
	if (ctx.activeLink) return 'anchored';
	return 'hidden';
}

export function initSiteNavMachines(): {
	indicator?: MachineInstance<NavIndicatorState, NavIndicatorEvent, NavIndicatorContext>;
	scroll?: MachineInstance<ScrollNavState, ScrollNavEvent, ScrollNavContext>;
} {
	initMobileNav();
	const nav = document.querySelector<HTMLElement>('.nav-links');
	const indicatorEl = document.querySelector<HTMLElement>('.nav-links__indicator');
	let indicatorMachine: MachineInstance<NavIndicatorState, NavIndicatorEvent, NavIndicatorContext> | undefined;

	if (nav && indicatorEl) {
		const activeLink = nav.querySelector<HTMLElement>('.nav-link.is-active');
		const initialCtx: NavIndicatorContext = {
			activeLink,
			hoveredLink: null,
			focusedLink: null,
		};

		function syncIndicatorGeometry(ctx: Readonly<NavIndicatorContext>) {
			if (!nav || !indicatorEl) return;
			const target = ctx.hoveredLink ?? ctx.focusedLink ?? ctx.activeLink;
			if (!target) {
				indicatorEl.classList.remove('is-ready');
				return;
			}
			const navBox = nav.getBoundingClientRect();
			const box = target.getBoundingClientRect();
			if (box.width === 0) return;
			indicatorEl.style.width = `${box.width}px`;
			indicatorEl.style.transform = `translateX(${box.left - navBox.left}px)`;
			indicatorEl.classList.add('is-ready');
		}

		indicatorMachine = createMachine<NavIndicatorState, NavIndicatorEvent, NavIndicatorContext>({
			id: 'navIndicator',
			initial: resolveIndicatorState(initialCtx),
			context: initialCtx,
			element: indicatorEl,
			states: {
				hidden: {},
				anchored: {},
				tracking: {},
			},
			on: {
				HOVER_ENTER: (ctx, event) => {
					const next = { ...ctx, hoveredLink: event.link };
					return { state: resolveIndicatorState(next), context: next };
				},
				HOVER_LEAVE: (ctx) => {
					const next = { ...ctx, hoveredLink: null };
					return { state: resolveIndicatorState(next), context: next };
				},
				FOCUS_IN: (ctx, event) => {
					const next = { ...ctx, focusedLink: event.link };
					return { state: resolveIndicatorState(next), context: next };
				},
				FOCUS_OUT: (ctx, event) => {
					const nextTarget = event.relatedTarget as Node | null;
					if (nextTarget && nav.contains(nextTarget)) return;
					const next = { ...ctx, focusedLink: null };
					return { state: resolveIndicatorState(next), context: next };
				},
				MEASURE: (ctx) => ({
					state: resolveIndicatorState(ctx),
				}),
			},
			onChange(_state, ctx) {
				syncIndicatorGeometry(ctx);
			},
		});

		nav.querySelectorAll<HTMLElement>('.nav-link').forEach((link) => {
			link.addEventListener('pointerenter', () => indicatorMachine?.send({ type: 'HOVER_ENTER', link }));
			link.addEventListener('focus', () => indicatorMachine?.send({ type: 'FOCUS_IN', link }));
		});
		nav.addEventListener('pointerleave', () => indicatorMachine?.send({ type: 'HOVER_LEAVE' }));
		nav.addEventListener('focusout', (e) =>
			indicatorMachine?.send({ type: 'FOCUS_OUT', relatedTarget: e.relatedTarget })
		);
		document.fonts.ready.then(() => indicatorMachine?.send({ type: 'MEASURE' }));
		window.addEventListener('resize', () => indicatorMachine?.send({ type: 'MEASURE' }), { passive: true });
	}

	// --- Sticky header, scroll telemetry machine --
	const header = document.getElementById('siteNav');
	const progressEl = document.getElementById('scrollProgress');
	let scrollMachine: MachineInstance<ScrollNavState, ScrollNavEvent, ScrollNavContext> | undefined;

	if (header) {
		const revealThreshold = 8;

		scrollMachine = createMachine<ScrollNavState, ScrollNavEvent, ScrollNavContext>({
			id: 'siteScroll',
			initial: window.scrollY > revealThreshold ? 'stuck' : 'at-top',
			context: {
				scrollY: window.scrollY,
				progress: 0,
			},
			element: header,
			states: {
				'at-top': {},
				stuck: {},
			},
			on: {
				SCROLL: (_ctx, event) => {
					const progress =
						event.maxScroll > 0 ? Math.min(100, Math.max(0, (event.scrollY / event.maxScroll) * 100)) : 0;
					const stuck = event.scrollY > revealThreshold;
					return {
						state: stuck ? 'stuck' : 'at-top',
						context: {
							scrollY: event.scrollY,
							progress,
						},
					};
				},
			},
			onChange(state, ctx) {
				header.classList.toggle('is-stuck', state === 'stuck');
				if (progressEl) {
					progressEl.style.width = `${ctx.progress}%`;
				}
			},
		});

		let ticking = false;
		const dispatchScroll = () => {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				ticking = false;
				const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
				scrollMachine?.send({ type: 'SCROLL', scrollY: window.scrollY, maxScroll });
			});
		};

		window.addEventListener('scroll', dispatchScroll, { passive: true });
		window.addEventListener('resize', dispatchScroll, { passive: true });
		if ('ResizeObserver' in window) {
			const ro = new ResizeObserver(dispatchScroll);
			ro.observe(document.documentElement);
		}
		dispatchScroll();
	}

	return { indicator: indicatorMachine, scroll: scrollMachine };
}
