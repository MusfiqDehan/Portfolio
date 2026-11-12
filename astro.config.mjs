// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { EnumChangefreq } from 'sitemap';

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Reads content frontmatter to extract real modification/publication dates
 * so Google and search engines receive accurate <lastmod> signals.
 * @returns {Record<string, string>}
 */
function getContentDates() {
	/** @type {Record<string, string>} */
	const dates = {};
	const root = process.cwd();

	// Blog posts
	const blogDir = path.join(root, 'src/content/blog');
	let latestBlogDate = '';
	if (fs.existsSync(blogDir)) {
		for (const file of fs.readdirSync(blogDir)) {
			if (!file.endsWith('.md')) continue;
			const content = fs.readFileSync(path.join(blogDir, file), 'utf-8');
			const pubMatch = content.match(/pubDate:\s*([^\r\n]+)/);
			const updatedMatch = content.match(/updatedDate:\s*([^\r\n]+)/);
			const slug = file.replace(/\.md$/, '');
			const rawDate = (updatedMatch ? updatedMatch[1] : pubMatch ? pubMatch[1] : '').replace(/['"]/g, '').trim();
			if (rawDate) {
				const iso = new Date(rawDate).toISOString();
				dates[`/blog/${slug}`] = iso;
				if (!latestBlogDate || iso > latestBlogDate) {
					latestBlogDate = iso;
				}
			}
		}
	}
	if (latestBlogDate) {
		dates['/blog'] = latestBlogDate;
		dates['/'] = latestBlogDate;
	}

	// Projects
	const projectsDir = path.join(root, 'src/content/projects');
	let latestProjectDate = '';
	if (fs.existsSync(projectsDir)) {
		for (const file of fs.readdirSync(projectsDir)) {
			if (!file.endsWith('.md')) continue;
			const content = fs.readFileSync(path.join(projectsDir, file), 'utf-8');
			const startMatch = content.match(/startISO:\s*([^\r\n]+)/);
			const endMatch = content.match(/endISO:\s*([^\r\n]+)/);
			const slug = file.replace(/\.md$/, '');
			const rawDate = (endMatch ? endMatch[1] : startMatch ? startMatch[1] : '').replace(/['"]/g, '').trim();
			if (rawDate) {
				const iso = new Date(rawDate).toISOString();
				dates[`/projects/${slug}`] = iso;
				if (!latestProjectDate || iso > latestProjectDate) {
					latestProjectDate = iso;
				}
			}
		}
	}
	if (latestProjectDate) {
		dates['/projects'] = latestProjectDate;
	}

	// Static pages (about, contact, resume)
	const staticPages = ['/about', '/contact', '/resume'];
	for (const p of staticPages) {
		const filePath = path.join(root, 'src/pages', `${p.slice(1)}.astro`);
		if (fs.existsSync(filePath)) {
			dates[p] = fs.statSync(filePath).mtime.toISOString();
		}
	}

	return dates;
}

const contentDates = getContentDates();

/**
 * Generates sitemap.xml in dist/ and public/ as an alias to sitemap-index.xml
 * so search engines and tools looking for /sitemap.xml directly get a 200 OK.
 * @returns {import('astro').AstroIntegration}
 */
function sitemapXmlIntegration() {
	return {
		name: 'sitemap-xml-alias',
		hooks: {
			'astro:build:done': async ({ dir, logger }) => {
				const destDir = fileURLToPath(dir);
				const indexPath = path.join(destDir, 'sitemap-index.xml');
				const distSitemapPath = path.join(destDir, 'sitemap.xml');
				const publicSitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');

				if (fs.existsSync(indexPath)) {
					fs.copyFileSync(indexPath, distSitemapPath);
					fs.copyFileSync(indexPath, publicSitemapPath);
					logger.info('Copied sitemap-index.xml to sitemap.xml in dist/ and public/');
				}
			},
		},
	};
}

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

				const pathname = item.url.replace('https://musfiqdehan.com', '') || '/';
				if (contentDates[pathname]) {
					item.lastmod = contentDates[pathname];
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
		sitemapXmlIntegration(),
	],
	markdown: {
		shikiConfig: {
			themes: { light: 'github-light', dark: 'github-dark' },
			defaultColor: false,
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
