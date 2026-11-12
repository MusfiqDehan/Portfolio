import { createMachine, type MachineInstance } from '../fsm';

export type ViewportEffectsState = 'active' | 'reduced-motion';

export type ViewportEffectsContext = {
	revealedCount: number;
	totalRevealItems: number;
	finePointer: boolean;
	reduceMotion: boolean;
};

export type ViewportEffectsEvent =
	| { type: 'ITEM_REVEALED'; count: number }
	| { type: 'MOTION_PREF_CHANGE'; reduceMotion: boolean };

/**
 * Viewport-level progressive enhancement micro-machines:
 * 1. Scroll-reveal (`[data-reveal]` -> `.is-revealed` + `data-state="revealed"`)
 * 2. Pointer-tracked spotlight (`[data-spotlight]` -> `--mx` / `--my`)
 * 3. Magnetic controls (`[data-magnetic]` -> `data-state="idle|attracted"`, with
 *    safe reset on `pointerleave`, `pointercancel`, and `blur`).
 */
export function initViewportEffects(): MachineInstance<
	ViewportEffectsState,
	ViewportEffectsEvent,
	ViewportEffectsContext
> {
	const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
	const mqReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
	const reduceMotion = Boolean(mqReduce?.matches);
	const finePointer = Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);

	let revealedCount = 0;

	function markRevealed(el: HTMLElement) {
		if (!el.classList.contains('is-revealed')) {
			el.classList.add('is-revealed');
			revealedCount++;
		}
		el.setAttribute('data-state', 'revealed');
	}

	const machine = createMachine<ViewportEffectsState, ViewportEffectsEvent, ViewportEffectsContext>({
		id: 'viewportEffects',
		initial: reduceMotion ? 'reduced-motion' : 'active',
		context: {
			revealedCount: 0,
			totalRevealItems: items.length,
			finePointer,
			reduceMotion,
		},
		states: {
			active: {},
			'reduced-motion': {},
		},
		on: {
			ITEM_REVEALED: (ctx, event) => ({
				context: { ...ctx, revealedCount: event.count },
			}),
			MOTION_PREF_CHANGE: (ctx, event) => ({
				state: event.reduceMotion ? 'reduced-motion' : 'active',
				context: { ...ctx, reduceMotion: event.reduceMotion },
			}),
		},
	});

	if (reduceMotion || !('IntersectionObserver' in window)) {
		items.forEach(markRevealed);
		machine.send({ type: 'ITEM_REVEALED', count: revealedCount });
	} else {
		items.forEach((el) => {
			if (!el.classList.contains('is-revealed')) {
				el.setAttribute('data-state', 'hidden');
			}
		});
		const io = new IntersectionObserver(
			(entries) => {
				let changed = false;
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					markRevealed(entry.target as HTMLElement);
					io.unobserve(entry.target);
					changed = true;
				}
				if (changed) {
					machine.send({ type: 'ITEM_REVEALED', count: revealedCount });
				}
			},
			{ rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
		);
		items.forEach((el) => io.observe(el));
	}

	if (finePointer && !reduceMotion) {
		let pending = false;
		let lastEvent: PointerEvent | null = null;

		document.addEventListener(
			'pointermove',
			(event) => {
				lastEvent = event;
				if (pending) return;
				pending = true;
				requestAnimationFrame(() => {
					pending = false;
					const e = lastEvent;
					if (!e) return;
					const card = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-spotlight]');
					if (!card) return;
					const box = card.getBoundingClientRect();
					if (box.width === 0 || box.height === 0) return;
					card.style.setProperty('--mx', `${((e.clientX - box.left) / box.width) * 100}%`);
					card.style.setProperty('--my', `${((e.clientY - box.top) / box.height) * 100}%`);
				});
			},
			{ passive: true }
		);

		document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
			const strength = 0.28;
			el.setAttribute('data-state', 'idle');

			const reset = () => {
				el.style.transform = '';
				el.setAttribute('data-state', 'idle');
			};

			el.addEventListener('pointermove', (e) => {
				if (machine.getState() === 'reduced-motion') return;
				const box = el.getBoundingClientRect();
				const dx = (e.clientX - (box.left + box.width / 2)) * strength;
				const dy = (e.clientY - (box.top + box.height / 2)) * strength;
				el.style.transform = `translate(${dx}px, ${dy}px)`;
				el.setAttribute('data-state', 'attracted');
			});

			el.addEventListener('pointerleave', reset);
			el.addEventListener('pointercancel', reset);
			el.addEventListener('blur', reset);
		});
	}

	mqReduce?.addEventListener?.('change', (e) => {
		if (e.matches) {
			items.forEach(markRevealed);
		}
		machine.send({ type: 'MOTION_PREF_CHANGE', reduceMotion: e.matches });
	});

	return machine;
}
