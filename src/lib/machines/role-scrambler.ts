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

// Safe schematic glyphs — deliberately excludes `<`, `>`, and `&` so innerHTML
// never parses a scramble glyph as a malformed HTML tag.
const CHARS = '!-_\\/[]{}=+*^?#________';

const HTML_ESC: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;',
};

function escapeHtml(s: string): string {
	return s.replace(/[&<>"']/g, (c) => HTML_ESC[c] ?? c);
}

/**
 * Character-scramble role rotator state machine.
 */
export function initRoleScrambler():
	| MachineInstance<ScramblerState, ScramblerEvent, ScramblerContext>
	| undefined {
	const slot = document.getElementById('roleSlot');
	if (!slot) return undefined;

	const roles = (slot.dataset.roles ?? '').split('|').filter(Boolean);
	if (!roles.length) return undefined;

	const mqReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
	const initialReduce = Boolean(mqReduce?.matches);

	let frame = 0;
	let raf = 0;
	let queue: { from: string; to: string; start: number; end: number; char?: string }[] = [];

	function stopAnimation() {
		if (raf) {
			cancelAnimationFrame(raf);
			raf = 0;
		}
	}

	function startScramble(nextText: string, onComplete: () => void) {
		stopAnimation();
		const current = slot!.textContent ?? '';
		const length = Math.max(current.length, nextText.length);
		queue = [];
		for (let i = 0; i < length; i++) {
			const start = Math.floor(Math.random() * 24);
			queue.push({
				from: current[i] ?? '',
				to: nextText[i] ?? '',
				start,
				end: start + Math.floor(Math.random() * 24) + 8,
			});
		}
		frame = 0;

		function update() {
			let output = '';
			let done = 0;
			for (const item of queue) {
				if (frame >= item.end) {
					done++;
					output += escapeHtml(item.to);
				} else if (frame >= item.start) {
					if (!item.char || Math.random() < 0.28) {
						item.char = CHARS[Math.floor(Math.random() * CHARS.length)];
					}
					output += `<span class="scramble">${escapeHtml(item.char)}</span>`;
				} else {
					output += escapeHtml(item.from);
				}
			}
			slot!.innerHTML = output;
			if (done < queue.length) {
				frame++;
				raf = requestAnimationFrame(update);
			} else {
				raf = 0;
				onComplete();
			}
		}

		update();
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
								startScramble(ctx.roles[nextIndex], () => {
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
						startScramble(ctx.roles[nextIndex], () => {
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
	}, 3200);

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
		machine.send({ type: 'MOTION_PREF_CHANGE', reduceMotion: e.matches });
	});

	window.addEventListener('pagehide', () => {
		clearInterval(timer);
		stopAnimation();
	});

	return machine;
}
