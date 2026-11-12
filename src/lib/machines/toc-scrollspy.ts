import { createMachine, type MachineInstance } from '../fsm';

export type TocScrollspyState = 'idle' | 'tracking';

export type TocScrollspyContext = {
	activeId: string | null;
	headingIds: string[];
};

export type TocScrollspyEvent = {
	type: 'ACTIVATE';
	id: string | null;
};

/**
 * Deterministic Table-of-Contents Scrollspy Machine.
 *
 * Unlike a narrow-band IntersectionObserver that creates "dead zones" when scrolling
 * up through long sections, this machine evaluates heading positions relative to the
 * reading line so the active section is always well-defined in both scroll directions.
 */
export function initTocScrollspy():
	| MachineInstance<TocScrollspyState, TocScrollspyEvent, TocScrollspyContext>
	| undefined {
	const toc = document.querySelector<HTMLElement>('.rail-toc');
	const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.rail-toc a'));
	if (!toc || !links.length) return undefined;

	const pairs = links
		.map((link) => {
			const id = decodeURIComponent(link.hash.slice(1));
			const target = document.getElementById(id);
			return target ? { id, link, target } : null;
		})
		.filter((item): item is { id: string; link: HTMLAnchorElement; target: HTMLElement } => Boolean(item));

	if (!pairs.length) return undefined;

	const headingIds = pairs.map((p) => p.id);

	function computeActiveId(): string | null {
		// Reading line sits just below the sticky header (~140px or 22% of viewport).
		const readingLine = Math.min(160, Math.max(96, window.innerHeight * 0.22));

		// If the user reached the very bottom of the page, prefer the last visible heading.
		const atBottom =
			window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
		if (atBottom) {
			for (let i = pairs.length - 1; i >= 0; i--) {
				const rect = pairs[i].target.getBoundingClientRect();
				if (rect.top < window.innerHeight * 0.85) {
					return pairs[i].id;
				}
			}
		}

		let candidate: string | null = null;
		for (const { id, target } of pairs) {
			const rect = target.getBoundingClientRect();
			if (rect.top <= readingLine) {
				candidate = id;
			} else {
				break;
			}
		}

		// When at the top of the article before the first h2 crosses the reading line,
		// highlight the first heading so the TOC never sits blank.
		return candidate ?? pairs[0].id;
	}

	const initialId = computeActiveId();

	const machine = createMachine<TocScrollspyState, TocScrollspyEvent, TocScrollspyContext>({
		id: 'tocScrollspy',
		initial: initialId ? 'tracking' : 'idle',
		context: {
			activeId: initialId,
			headingIds,
		},
		element: toc,
		states: {
			idle: {},
			tracking: {},
		},
		on: {
			ACTIVATE: (ctx, event) => {
				if (ctx.activeId === event.id) return;
				return {
					state: event.id ? 'tracking' : 'idle',
					context: { ...ctx, activeId: event.id },
				};
			},
		},
		onChange(_state, ctx) {
			for (const { id, link } of pairs) {
				const isCurrent = id === ctx.activeId;
				link.classList.toggle('is-current', isCurrent);
				link.setAttribute('data-state', isCurrent ? 'current' : 'idle');
				if (isCurrent) {
					link.setAttribute('aria-current', 'location');
				} else {
					link.removeAttribute('aria-current');
				}
			}
		},
	});

	let ticking = false;
	const onScrollOrResize = () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(() => {
			ticking = false;
			machine.send({ type: 'ACTIVATE', id: computeActiveId() });
		});
	};

	window.addEventListener('scroll', onScrollOrResize, { passive: true });
	window.addEventListener('resize', onScrollOrResize, { passive: true });

	links.forEach((link) => {
		link.addEventListener('click', () => {
			const id = decodeURIComponent(link.hash.slice(1));
			if (headingIds.includes(id)) {
				machine.send({ type: 'ACTIVATE', id });
			}
		});
	});

	window.addEventListener('hashchange', () => {
		const id = decodeURIComponent(window.location.hash.slice(1));
		if (headingIds.includes(id)) {
			machine.send({ type: 'ACTIVATE', id });
		}
	});

	return machine;
}
