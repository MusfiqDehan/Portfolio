import { createMachine, type MachineInstance } from '../fsm';

export type ScramblerState = 'disabled' | 'holding' | 'scrambling' | 'paused';

export type ScramblerContext = {
	index: number;
	roles: string[];
	inViewport: boolean;
	docHidden: boolean;
	reduceMotion: boolean;
};

export type ScramblerEvent =
	| { type: 'TICK' }
	| { type: 'SCRAMBLE_DONE' }
	| { type: 'SET_ROLE'; index: number }
	| { type: 'VISIBILITY_CHANGE'; docHidden: boolean; inViewport: boolean }
	| { type: 'MOTION_PREF_CHANGE'; reduceMotion: boolean };

/** Fade between roles as a unit, keeping the initial title for reduced motion. */
export function initRoleScrambler():
	| MachineInstance<ScramblerState, ScramblerEvent, ScramblerContext>
	| undefined {
	const slot = document.getElementById('roleSlot');
	if (!slot) return undefined;

	const roles = (slot.dataset.roles ?? '').split('|').filter(Boolean);
	if (!roles.length) return undefined;

	const mqReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
	const fixed = document.documentElement.dataset.reducedMotion === 'true' || document.documentElement.dataset.screenshot === 'true';
	const initialReduce = fixed || Boolean(mqReduce?.matches);
	let transition: Animation | undefined;

	function stopAnimation() {
		transition?.cancel();
		transition = undefined;
	}

	function fadeRole(nextText: string, onComplete: () => void) {
		stopAnimation();
		const group = slot!.parentElement!;
		transition = group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in' });
		transition.onfinish = () => {
			slot!.textContent = nextText;
			transition = group.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
			transition.onfinish = onComplete;
		};
	}

	const machine = createMachine<ScramblerState, ScramblerEvent, ScramblerContext>({
		id: 'roleScrambler',
		initial: initialReduce ? 'disabled' : document.hidden ? 'paused' : 'holding',
		context: {
			index: 0,
			roles,
			inViewport: true,
			docHidden: document.hidden,
			reduceMotion: initialReduce,
		},
		element: slot,
		states: {
			disabled: {},
			holding: {
				on: {
					TICK: (ctx) => {
						const nextIndex = (ctx.index + 1) % ctx.roles.length;
						return {
							state: 'scrambling',
							context: { ...ctx, index: nextIndex },
							effect: () => {
								fadeRole(ctx.roles[nextIndex], () => {
									machine.send({ type: 'SCRAMBLE_DONE' });
								});
							},
						};
					},
				},
			},
			scrambling: {
				on: {
					SCRAMBLE_DONE: () => 'holding',
				},
			},
			paused: {},
		},
		on: {
			SET_ROLE: (ctx, event) => {
				const nextIndex = ((event.index % ctx.roles.length) + ctx.roles.length) % ctx.roles.length;
				if (ctx.reduceMotion || ctx.docHidden || !ctx.inViewport) {
					stopAnimation();
					slot.textContent = ctx.roles[nextIndex];
					return {
						state: ctx.reduceMotion ? 'disabled' : 'paused',
						context: { ...ctx, index: nextIndex },
					};
				}
				return {
					state: 'scrambling',
					context: { ...ctx, index: nextIndex },
					effect: () => {
						fadeRole(ctx.roles[nextIndex], () => {
							machine.send({ type: 'SCRAMBLE_DONE' });
						});
					},
				};
			},
			VISIBILITY_CHANGE: (ctx, event) => {
				const nextCtx = {
					...ctx,
					docHidden: event.docHidden,
					inViewport: event.inViewport,
				};
				if (nextCtx.reduceMotion) return { state: 'disabled', context: nextCtx };
				if (nextCtx.docHidden || !nextCtx.inViewport) {
					stopAnimation();
					slot.textContent = nextCtx.roles[nextCtx.index];
					return { state: 'paused', context: nextCtx };
				}
				return { state: 'holding', context: nextCtx };
			},
			MOTION_PREF_CHANGE: (ctx, event) => {
				const nextCtx = { ...ctx, reduceMotion: event.reduceMotion };
				if (event.reduceMotion) {
					stopAnimation();
					slot.textContent = nextCtx.roles[nextCtx.index];
					return { state: 'disabled', context: nextCtx };
				}
				if (nextCtx.docHidden || !nextCtx.inViewport) {
					return { state: 'paused', context: nextCtx };
				}
				return { state: 'holding', context: nextCtx };
			},
		},
		onChange(_state, ctx) {
			slot.dataset.roleIndex = String(ctx.index);
		},
	});

	const timer = window.setInterval(() => {
		if (machine.getState() === 'holding') {
			machine.send({ type: 'TICK' });
		}
	}, 6200);

	document.addEventListener('visibilitychange', () => {
		machine.send({
			type: 'VISIBILITY_CHANGE',
			docHidden: document.hidden,
			inViewport: machine.getContext().inViewport,
		});
	});

	if ('IntersectionObserver' in window) {
		const heroEl = slot.closest('.hero') ?? slot;
		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					machine.send({
						type: 'VISIBILITY_CHANGE',
						docHidden: document.hidden,
						inViewport: entry.isIntersecting,
					});
				}
			},
			{ threshold: 0 }
		);
		io.observe(heroEl);
	}

	mqReduce?.addEventListener?.('change', (e) => {
		machine.send({ type: 'MOTION_PREF_CHANGE', reduceMotion: fixed || e.matches });
	});

	window.addEventListener('pagehide', () => {
		clearInterval(timer);
		stopAnimation();
	});

	return machine;
}
