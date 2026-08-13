import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { ogCoverSvg, type Motif } from '../../lib/cover';
import { ROLE_MAP } from '../../data/roles';

/**
 * Build-time Open Graph cards.
 *
 * Every share surface gets a real 1200x630 PNG rasterised from the same generative
 * SVG that renders inline on the page - so the social preview and the page artwork
 * are literally the same drawing, and neither can drift from the other.
 */

type Card = {
	route: string;
	motif: Motif;
	seed: string;
	accentHex: string;
	kicker: string;
	title: string;
	subtitle?: string;
};

// Accents resolved to hex here: sharp rasterises without a CSS cascade.
const HEX: Record<string, string> = {
	fullstack: '#a78bfa',
	backend: '#22d3ee',
	ai: '#f472b6',
	devops: '#fbbf24',
	software: '#a3e635',
};

export const getStaticPaths: GetStaticPaths = async () => {
	const projects = await getCollection('projects');
	const posts = await getCollection('blog');

	const cards: Card[] = [
		{
			route: 'default',
			motif: 'mesh',
			seed: 'musfiqdehan-home',
			accentHex: HEX.backend,
			kicker: 'Full stack · Backend · AI · DevOps',
			title: 'I design and operate the systems behind the product.',
			subtitle: '5+ years building multi-tenant SaaS, distributed pipelines and AI infrastructure.',
		},
		{
			route: 'projects',
			motif: 'infra',
			seed: 'musfiqdehan-projects',
			accentHex: HEX.fullstack,
			kicker: 'Selected work',
			title: 'Four systems, four different hard parts',
			subtitle: 'Case studies on distributed crawling, bulk email, hardware integration and release engineering.',
		},
		{
			route: 'blog',
			motif: 'stream',
			seed: 'musfiqdehan-blog',
			accentHex: HEX.backend,
			kicker: 'Writing',
			title: 'Notes from inside the systems',
			subtitle: 'Engineering write-ups on decisions I had to make, defend, and live with.',
		},
		{
			route: 'about',
			motif: 'agent',
			seed: 'musfiqdehan-about',
			accentHex: HEX.ai,
			kicker: 'About',
			title: 'Senior Full Stack Software Engineer, Dhaka',
			subtitle: 'From an NLP thesis to production systems that have to stay up.',
		},
		{
			route: 'resume',
			motif: 'package',
			seed: 'musfiqdehan-resume',
			accentHex: HEX.software,
			kicker: 'Resume',
			title: 'Md. Musfiqur Rahaman - the long version',
			subtitle: 'Four years, four employers, and a stack that grew with the problems.',
		},
		{
			route: 'contact',
			motif: 'fanout',
			seed: 'musfiqdehan-contact',
			accentHex: HEX.devops,
			kicker: 'Contact',
			title: 'Tell me what has to stay up.',
			subtitle: 'Open to senior backend, platform and AI engineering work.',
		},
		...projects.map(
			(p): Card => ({
				route: `projects/${p.id}`,
				motif: p.data.motif as Motif,
				seed: p.id,
				accentHex: HEX[p.data.primaryRole] ?? HEX.backend,
				kicker: `${ROLE_MAP[p.data.primaryRole].short} · ${p.data.context}`,
				title: p.data.title,
				subtitle: p.data.tagline,
			})
		),
		...posts.map(
			(p): Card => ({
				route: `blog/${p.id}`,
				motif: p.data.motif as Motif,
				seed: p.id,
				accentHex: HEX[p.data.primaryRole] ?? HEX.backend,
				kicker: `${p.data.kicker} · ${p.data.readingTime} min read`,
				title: p.data.title,
				subtitle: p.data.description,
			})
		),
	];

	return cards.map((card) => ({ params: { route: card.route }, props: { card } }));
};

export const GET: APIRoute = async ({ props }) => {
	const card = props.card as Card;
	const svg = ogCoverSvg(card);
	const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

	return new Response(new Uint8Array(png), {
		headers: {
			'Content-Type': 'image/png',
			'Cache-Control': 'public, max-age=31536000, immutable',
		},
	});
};
