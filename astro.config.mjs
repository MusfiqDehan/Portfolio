// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { EnumChangefreq } from 'sitemap';

// https://astro.build/config
export default defineConfig({
	site: 'https://musfiqdehan.com',
	trailingSlash: 'ignore',
	integrations: [
		sitemap({
			filter: (page) => !page.includes('/404'),
			serialize(item) {
				// Match the canonical form emitted by BaseHead: no trailing slash,
				// except on the root. A sitemap that disagrees with rel=canonical
				// is a self-inflicted duplicate-content signal.
				if (item.url !== 'https://musfiqdehan.com/') {
					item.url = item.url.replace(/\/$/, '');
				}

				if (item.url === 'https://musfiqdehan.com/') {
					item.changefreq = EnumChangefreq.WEEKLY;
					item.priority = 1.0;
				} else if (item.url.includes('/blog/')) {
					item.changefreq = EnumChangefreq.MONTHLY;
					item.priority = 0.7;
				} else if (item.url.includes('/projects/')) {
					item.changefreq = EnumChangefreq.MONTHLY;
					item.priority = 0.8;
				} else {
					item.changefreq = EnumChangefreq.MONTHLY;
					item.priority = 0.6;
				}
				return item;
			},
		}),
	],
	markdown: {
		shikiConfig: {
			themes: { light: 'github-light', dark: 'github-dark-dimmed' },
			wrap: false,
		},
	},
	build: {
		inlineStylesheets: 'auto',
	},
	vite: {
		build: {
			cssMinify: 'lightningcss',
		},
	},
});
