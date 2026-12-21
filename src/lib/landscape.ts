export const srcsetFor = (name: string) =>
	`/assets/layers/${name}-1280.webp 1280w, /assets/layers/${name}-1920.webp 1920w, /assets/layers/${name}-3840.webp 3840w`;

export const fallbackFor = (name: string) => `/assets/layers/${name}-1920.webp`;

export function daySceneFor(scene: string) {
	if (scene === 's1') {
		return { src: '/assets/layers/river-mist.webp', width: 1536, height: 864 };
	}
	const name = `${scene}-scene-day`;
	return { src: fallbackFor(name), srcset: srcsetFor(name), sizes: '100vw', width: 3840, height: 2160 };
}
