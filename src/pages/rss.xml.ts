import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE } from '../data/site';

export async function GET(context: APIContext) {
	const posts = (await getCollection('blog')).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
	const site = context.site ?? new URL(SITE.url);

	return rss({
		title: `${SITE.name} - Engineering writing`,
		description:
			'Long-form engineering notes on distributed systems, multi-tenant architecture, delivery guarantees, AI pipelines and release automation.',
		site,
		trailingSlash: false,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			link: `/blog/${post.id}`,
			categories: post.data.tags,
			author: `musfiqdehan@gmail.com (${SITE.name})`,
		})),
		customData: [
			`<language>en-us</language>`,
			`<copyright>© ${new Date().getFullYear()} ${SITE.name}</copyright>`,
			`<image><url>${new URL('/og/blog.png', site).href}</url><title>${SITE.name}</title><link>${site.href}</link></image>`,
		].join(''),
	});
}
