import { createMachine, type MachineInstance } from '../fsm';

export type ParallaxStageState = 'booting' | 'active' | 'reduced-motion';

export type ParallaxStageContext = {
	stageCount: number;
	activeStages: number;
	pointerX: number;
	pointerY: number;
	scrollProgress: number;
	screenshotMode: boolean;
};

export type ParallaxStageEvent =
	| { type: 'READY'; activeStages: number }
	| { type: 'UPDATE'; activeStages: number; scrollProgress: number }
	| { type: 'POINTER'; x: number; y: number }
	| { type: 'MOTION_PREF'; reduced: boolean };

interface StageRecord {
	root: HTMLElement;
	variant: string;
	sceneLayers: HTMLElement[];
	midLayers: HTMLElement[];
	nearLayers: HTMLElement[];
	nearLeftLayers: HTMLElement[];
	nearRightLayers: HTMLElement[];
	titleLayer: HTMLElement | null;
	copyLayer: HTMLElement | null;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function waitForImage(img: HTMLImageElement, timeoutMs = 4000): Promise<void> {
	if (img.complete && img.naturalWidth > 0) return Promise.resolve();
	return new Promise((resolve) => {
		let done = false;
		const finish = () => {
			if (done) return;
			done = true;
			img.removeEventListener('load', finish);
			img.removeEventListener('error', finish);
			resolve();
		};
		img.addEventListener('load', finish, { once: true });
		img.addEventListener('error', finish, { once: true });
		window.setTimeout(finish, timeoutMs);
	});
}

function collectStages(): StageRecord[] {
	return Array.from(document.querySelectorAll<HTMLElement>('[data-parallax-stage]')).map((root) => ({
		root,
		variant: root.dataset.parallaxStage ?? 'banner',
		sceneLayers: Array.from(root.querySelectorAll<HTMLElement>('[data-plane="scene"]')),
		midLayers: Array.from(root.querySelectorAll<HTMLElement>('[data-plane="mid"]')),
		nearLayers: Array.from(root.querySelectorAll<HTMLElement>('[data-plane="near"]')),
		nearLeftLayers: Array.from(root.querySelectorAll<HTMLElement>('[data-plane="near-left"]')),
		nearRightLayers: Array.from(root.querySelectorAll<HTMLElement>('[data-plane="near-right"]')),
		titleLayer: root.querySelector<HTMLElement>('[data-plane="title"]'),
		copyLayer: root.querySelector<HTMLElement>('[data-plane="copy"]'),
	}));
}

function populateQaTextBoxes(): void {
	const boxes: Array<{
		label: string;
		color: string;
		fontSize: number;
		fontWeight: number;
		x0: number;
		y0: number;
		x1: number;
		y1: number;
	}> = [];
	const vw = window.innerWidth;
	const vh = window.innerHeight;
	const selectors = '[data-parallax-stage] h1, [data-parallax-stage] h2, [data-parallax-stage] p, [data-parallax-stage] a, [data-parallax-stage] .btn';
	document.querySelectorAll<HTMLElement>(selectors).forEach((el, idx) => {
		const style = window.getComputedStyle(el);
		if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) < 0.25) return;
		const rect = el.getBoundingClientRect();
		if (rect.width < 12 || rect.height < 10) return;
		if (rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) return;
		const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 42);
		if (!text) return;
		boxes.push({
			label: `${el.tagName.toLowerCase()}_${idx}:${text}`,
			color: style.color,
			fontSize: parseFloat(style.fontSize) || 16,
			fontWeight: parseInt(style.fontWeight, 10) || 400,
			x0: Math.max(0, Math.round(rect.left)),
			y0: Math.max(0, Math.round(rect.top)),
			x1: Math.min(vw, Math.round(rect.right)),
			y1: Math.min(vh, Math.round(rect.bottom)),
		});
	});
	(window as unknown as { __QA_TEXT_BOXES__?: typeof boxes }).__QA_TEXT_BOXES__ = boxes;
}

/**
 * Multi-plane 2.5D parallax Finite State Machine (`parallaxStage`).
 * - Pure reversible transforms driven by normalized scroll progress + fine pointer.
 * - Asymmetric edge-clamping keeps cut borders offscreen while allowing outward tuck.
 * - Culls off-viewport stages (`visibility: hidden`, clears `will-change` & `filter`).
 * - Supports deterministic QA hooks (`?p=`, `?screenshot=1`, `?reducedMotion=1`).
 */
export function initParallaxStages(): MachineInstance<ParallaxStageState, ParallaxStageEvent, ParallaxStageContext> {
	const params = new URLSearchParams(window.location.search);
	const screenshotMode = params.get('screenshot') === '1';
	const forcedReduced = params.get('reducedMotion') === '1';
	const forcedProgressRaw = params.get('p');
	const forcedProgress = forcedProgressRaw !== null ? clamp(Number(forcedProgressRaw), 0, 1) : null;

	const mqReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
	const finePointer = Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);
	const initialReduced = forcedReduced || Boolean(mqReduce?.matches);

	const stages = collectStages();
	const primaryRoot = stages[0]?.root ?? document.body;

	const machine = createMachine<ParallaxStageState, ParallaxStageEvent, ParallaxStageContext>({
		id: 'parallaxStage',
		initial: initialReduced ? 'reduced-motion' : 'booting',
		context: {
			stageCount: stages.length,
			activeStages: 0,
			pointerX: 0,
			pointerY: 0,
			scrollProgress: 0,
			screenshotMode,
		},
		element: primaryRoot,
		states: {
			booting: {
				on: {
					READY: (ctx, event) => ({
						state: 'active',
						context: { ...ctx, activeStages: event.activeStages },
					}),
				},
			},
			active: {},
			'reduced-motion': {},
		},
		on: {
			UPDATE: (ctx, event) => ({
				context: {
					...ctx,
					activeStages: event.activeStages,
					scrollProgress: event.scrollProgress,
				},
			}),
			POINTER: (ctx, event) => ({
				context: { ...ctx, pointerX: event.x, pointerY: event.y },
			}),
			MOTION_PREF: (ctx, event) => ({
				state: event.reduced ? 'reduced-motion' : 'active',
				context: ctx,
			}),
		},
	});

	let targetPx = 0;
	let targetPy = 0;
	let currentPx = 0;
	let currentPy = 0;
	let rafId = 0;

	const applyStage = (stage: StageRecord, reduced: boolean, px: number, py: number): boolean => {
		const rect = stage.root.getBoundingClientRect();
		const vh = window.innerHeight || 1;
		const buffer = vh * 0.45;
		const visible = rect.bottom > -buffer && rect.top < vh + buffer;

		stage.root.dataset.inView = visible ? 'true' : 'false';

		const allPlanes = [
			...stage.sceneLayers,
			...stage.midLayers,
			...stage.nearLayers,
			...stage.nearLeftLayers,
			...stage.nearRightLayers,
		];

		if (!visible) {
			for (const el of allPlanes) {
				el.style.visibility = 'hidden';
				el.style.willChange = 'auto';
				el.style.filter = 'none';
			}
			return false;
		}

		for (const el of allPlanes) {
			el.style.visibility = 'visible';
			el.style.willChange = reduced ? 'auto' : 'transform';
		}

		if (reduced) {
			for (const el of allPlanes) {
				el.style.transform = '';
				el.style.filter = 'none';
			}
			if (stage.titleLayer) {
				stage.titleLayer.style.transform = '';
				stage.titleLayer.style.opacity = '1';
			}
			if (stage.copyLayer) {
				stage.copyLayer.style.transform = '';
			}
			return true;
		}

		// Local progress: 0 when stage top hits viewport top (cover) or enters bottom (chapter/finale), 1 on exit.
		const p =
			stage.variant === 'cover'
				? clamp(-rect.top / Math.max(rect.height * 0.85, vh * 0.8), 0, 1)
				: clamp((vh - rect.top) / (vh + rect.height), 0, 1);

		const centered = p - 0.5;
		const ptr = finePointer ? 1 : 0;

		if (stage.variant === 'cover') {
			// Opening cover: subtle zoom-in on z-scene, grounded downward tuck on z-mid,
			// dramatic outward parting on z-near left/right palms, and Z-sandwiched title drift.
			const sceneScale = 1.07 + p * 0.08;
			const sceneTy = p * 5.5;
			const sceneTx = px * -0.9 * ptr;
			for (const el of stage.sceneLayers) {
				el.style.transform = `translate3d(${sceneTx.toFixed(2)}%, ${sceneTy.toFixed(2)}%, 0) scale(${sceneScale.toFixed(4)})`;
			}

			// Midground ridge: outward-only bottom tuck (+ty) so bottom edge never lifts offscreen.
			const midTy = Math.max(0, p * 14 + py * 0.8 * ptr);
			const midTx = px * 1.4 * ptr;
			const midScale = 1.06 + p * 0.05;
			for (const el of stage.midLayers) {
				el.style.transform = `translate3d(${midTx.toFixed(2)}%, ${midTy.toFixed(2)}%, 0) scale(${midScale.toFixed(4)})`;
			}

			// Near-lens canopy flanks: part outward cleanly past left/right edges as user zooms through.
			const partShift = p * 26;
			const nearScale = 1.06 + p * 0.14;
			const nearBlur = p > 0.12 ? Math.min(3.2, (p - 0.12) * 5.5) : 0;
			const blurVal = nearBlur > 0.15 ? `blur(${nearBlur.toFixed(2)}px)` : 'none';

			for (const el of stage.nearLeftLayers) {
				const lx = -partShift + Math.min(0, px * 2.2 * ptr);
				const ly = -p * 6 + py * 1.4 * ptr;
				el.style.transform = `translate3d(${lx.toFixed(2)}%, ${ly.toFixed(2)}%, 0) scale(${nearScale.toFixed(4)})`;
				el.style.filter = blurVal;
			}
			for (const el of stage.nearRightLayers) {
				const rx = partShift + Math.max(0, px * 2.2 * ptr);
				const ry = -p * 6 + py * 1.4 * ptr;
				el.style.transform = `translate3d(${rx.toFixed(2)}%, ${ry.toFixed(2)}%, 0) scale(${nearScale.toFixed(4)})`;
				el.style.filter = blurVal;
			}
			for (const el of stage.nearLayers) {
				const nx = px * 2.1 * ptr;
				const ny = -p * 8 + py * 1.4 * ptr;
				el.style.transform = `translate3d(${nx.toFixed(2)}%, ${ny.toFixed(2)}%, 0) scale(${nearScale.toFixed(4)})`;
				el.style.filter = blurVal;
			}

			// Monumental Z-sandwiched cover title drifts slower than foreground, faster than far hills.
			if (stage.titleLayer) {
				const titleTy = p * 24;
				const titleOp = clamp(1 - p * 1.25, 0, 1);
				stage.titleLayer.style.transform = `translate3d(${(px * -0.45 * ptr).toFixed(2)}%, ${titleTy.toFixed(2)}%, 0)`;
				stage.titleLayer.style.opacity = titleOp.toFixed(3);
			}
		} else {
			// Chapter, finale, and inner-page atmospheric banners: smooth 3-plane depth parallax.
			const sceneScale = 1.09 + Math.abs(centered) * 0.04;
			const sceneTy = centered * -7;
			const sceneTx = px * -0.75 * ptr;
			for (const el of stage.sceneLayers) {
				el.style.transform = `translate3d(${sceneTx.toFixed(2)}%, ${sceneTy.toFixed(2)}%, 0) scale(${sceneScale.toFixed(4)})`;
			}

			const midTy = Math.max(0, (0.5 - p) * 10 + 1.5);
			const midTx = px * 1.15 * ptr;
			for (const el of stage.midLayers) {
				el.style.transform = `translate3d(${midTx.toFixed(2)}%, ${midTy.toFixed(2)}%, 0) scale(1.06)`;
			}

			const nearTy = centered * -14;
			const nearTx = Math.max(0, p * 4 + px * 1.8 * ptr);
			for (const el of stage.nearLayers) {
				el.style.transform = `translate3d(${nearTx.toFixed(2)}%, ${nearTy.toFixed(2)}%, 0) scale(1.07)`;
			}
		}

		return true;
	};

	const renderFrame = () => {
		rafId = 0;
		const reduced = machine.getState() === 'reduced-motion';

		if (!reduced && finePointer) {
			currentPx += (targetPx - currentPx) * 0.14;
			currentPy += (targetPy - currentPy) * 0.14;
		} else {
			currentPx = 0;
			currentPy = 0;
		}

		let activeCount = 0;
		for (const stage of stages) {
			if (applyStage(stage, reduced, currentPx, currentPy)) {
				activeCount++;
			}
		}

		const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
		const scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);
		machine.send({ type: 'UPDATE', activeStages: activeCount, scrollProgress });

		if (!reduced && finePointer && (Math.abs(targetPx - currentPx) > 0.01 || Math.abs(targetPy - currentPy) > 0.01)) {
			rafId = requestAnimationFrame(renderFrame);
		}
	};

	const scheduleFrame = () => {
		if (!rafId) {
			rafId = requestAnimationFrame(renderFrame);
		}
	};

	window.addEventListener('scroll', scheduleFrame, { passive: true });
	window.addEventListener('resize', scheduleFrame, { passive: true });
	window.addEventListener('theme:change', scheduleFrame);

	if (finePointer) {
		window.addEventListener(
			'pointermove',
			(e) => {
				if (machine.getState() === 'reduced-motion') return;
				const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
				const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
				targetPx = clamp(nx, -1, 1);
				targetPy = clamp(ny, -1, 1);
				scheduleFrame();
			},
			{ passive: true }
		);
		document.addEventListener('pointerleave', () => {
			targetPx = 0;
			targetPy = 0;
			scheduleFrame();
		});
	}

	mqReduce?.addEventListener?.('change', (e) => {
		machine.send({ type: 'MOTION_PREF', reduced: forcedReduced || e.matches });
		scheduleFrame();
	});

	// Apply deterministic ?p= jump before marking screenshot ready.
	if (forcedProgress !== null) {
		const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
		window.scrollTo({ top: Math.round(forcedProgress * maxScroll), behavior: 'instant' as ScrollBehavior });
	}

	// Gate Beat-0 readiness strictly on visible active-theme images + fonts.ready, then warm-decode offscreen layers.
	const activeTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
	const bootImgs = stages[0]
		? Array.from(
				stages[0].root.querySelectorAll<HTMLImageElement>(
					`[data-layer-theme="${activeTheme}"] img, [data-layer-theme="shared"] img`
				)
			)
		: [];

	Promise.all([
		...bootImgs.map((img) => waitForImage(img)),
		document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve(),
	]).then(() => {
		if (!initialReduced) {
			machine.send({ type: 'READY', activeStages: stages.length });
		}
		renderFrame();

		if (screenshotMode) {
			// Reveal all scroll-triggered items in screenshot mode and wait 2 rAFs before flagging ready.
			document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
				el.classList.add('is-revealed');
				el.setAttribute('data-state', 'revealed');
			});
			requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					populateQaTextBoxes();
					document.body.id = 'screenshot-ready';
				});
			});
		} else {
			// Warm-decode offscreen layers asynchronously after Beat 0 boots.
			const idle = (cb: () => void) => {
				if (typeof window.requestIdleCallback === 'function') {
					window.requestIdleCallback(cb);
				} else {
					globalThis.setTimeout(cb, 300);
				}
			};
			idle(() => {
				document.querySelectorAll<HTMLImageElement>('[data-parallax-stage] img').forEach((img) => {
					if (!img.complete) {
						img.loading = 'eager';
					}
					img.decode?.().catch(() => {});
				});
			});
		}
	});

	return machine;
}
