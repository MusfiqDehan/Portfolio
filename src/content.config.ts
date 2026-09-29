import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { MOTIFS } from './lib/cover';

const motif = z.enum(MOTIFS as [string, ...string[]]);
const roleId = z.enum(['fullstack', 'backend', 'ai', 'devops', 'software']);

const projects = defineCollection({
	loader: glob({
		base: './src/content/projects',
		pattern: [
			'**/*.md',
			// Temporarily hidden from the portfolio — restore by removing these lines.
			'!supermart.md',
			'!fitpulse.md',
		],
	}),
	schema: z.object({
		title: z.string(),
		tagline: z.string(),
		/** Used verbatim in <meta name="description"> and card copy. */
		summary: z.string(),
		period: z.string(),
		startISO: z.string(),
		endISO: z.string().optional(),
		status: z.enum(['live', 'active', 'shipped', 'maintained']),
		/** Primary role the project demonstrates - drives the accent colour. */
		primaryRole: roleId,
		roles: z.array(roleId).min(1),
		motif,
		context: z.string(),
		stack: z.array(z.string()).min(1),
		highlights: z.array(z.string()).min(1),
		metrics: z
			.array(z.object({ value: z.string(), label: z.string() }))
			.max(4)
			.default([]),
		links: z
			.array(
				z.object({
					label: z.string(),
					href: z.url(),
					kind: z.enum(['code', 'live', 'package', 'docs']).default('code'),
				})
			)
			.default([]),
		demo: z
			.array(z.object({ role: z.string(), email: z.string(), password: z.string() }))
			.default([]),
		keywords: z.array(z.string()).default([]),
		featured: z.boolean().default(false),
		order: z.number().default(99),
	}),
});

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		/** Short label used on cards and in the OG kicker. */
		kicker: z.string(),
		primaryRole: roleId,
		motif,
		tags: z.array(z.string()).min(1),
		readingTime: z.number(),
		featured: z.boolean().default(false),
		relatedProject: z.string().optional(),
		keywords: z.array(z.string()).default([]),
	}),
});

export const collections = { projects, blog };
