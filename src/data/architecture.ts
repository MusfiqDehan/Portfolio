/**
 * The hero "living system" diagram.
 *
 * This is not decoration: it is a real request/data lifecycle assembled from the
 * systems on this site - an edge, a synchronous API, a stream plane, workers that
 * call models, and the stores behind them. Selecting a role in the Role Console
 * lights up the nodes that role actually owns.
 *
 * Coordinates are in a 1006 x 560 viewBox.
 */

export type ArchNode = {
	id: string;
	label: string;
	sub: string;
	x: number;
	y: number;
	w: number;
	h: number;
	/** Icon glyph key rendered inside the node. */
	glyph: 'browser' | 'shield' | 'server' | 'stream' | 'gear' | 'spark' | 'db' | 'vector' | 'chart';
	detail: string;
};

export type ArchEdge = {
	id: string;
	from: string;
	to: string;
	/** SVG path 'd'. Hand-tuned so the diagram reads as a system, not a flowchart. */
	d: string;
	/** Seconds of delay so packets don't move in lockstep. */
	delay: number;
	dashed?: boolean;
};

/*
 * Column geometry. Widths are chosen so the longest label and sub-label in each
 * column fit inside their box at the diagram's type sizes - the rightmost column
 * carries "Observability / Prometheus · Grafana", which sets the minimum.
 */
export const ARCH_NODES: ArchNode[] = [
	{
		id: 'client',
		label: 'Clients',
		sub: 'Web · Mobile · API',
		x: 16,
		y: 226,
		w: 164,
		h: 108,
		glyph: 'browser',
		detail: 'Everything a customer touches - the web dashboard, the phone app, and partner systems - all served by one backend, so they can never disagree with each other.',
	},
	{
		id: 'edge',
		label: 'Edge',
		sub: 'Cloudflare · Traefik',
		x: 214,
		y: 226,
		w: 164,
		h: 108,
		glyph: 'shield',
		detail: 'The front door. Handles security, gives each customer their own web address, absorbs traffic spikes, and lets new versions go live without anyone seeing an error page.',
	},
	{
		id: 'api',
		label: 'API',
		sub: 'Django · FastAPI',
		x: 412,
		y: 226,
		w: 170,
		h: 108,
		glyph: 'server',
		detail: 'The rulebook. Decides who is allowed to see and change what, based on the plan a customer pays for and the job the person does - and pushes live updates instead of making users refresh.',
	},
	{
		id: 'cache',
		label: 'Cache & Locks',
		sub: 'Redis · PgBouncer',
		x: 412,
		y: 58,
		w: 170,
		h: 96,
		glyph: 'gear',
		detail: 'Short-term memory. Keeps frequently used answers ready and stops the database being asked the same question thousands of times - the reason more users fit on the same hardware.',
	},
	{
		id: 'queue',
		label: 'Stream Plane',
		sub: 'Streams · Celery',
		x: 616,
		y: 226,
		w: 176,
		h: 108,
		glyph: 'stream',
		detail: 'The waiting line for slow work - reports, emails, imports. Failures retry automatically, and anything that truly cannot be processed is parked where a human can see it rather than silently dropped.',
	},
	{
		id: 'worker',
		label: 'Workers',
		sub: 'Scrapy · Playwright',
		x: 616,
		y: 58,
		w: 176,
		h: 96,
		glyph: 'gear',
		detail: 'The staff who do the heavy lifting in the background - gathering data, generating documents, processing batches - so nobody sits watching a loading spinner.',
	},
	{
		id: 'llm',
		label: 'Model Layer',
		sub: 'LLM · BGE-M3',
		x: 616,
		y: 406,
		w: 176,
		h: 96,
		glyph: 'spark',
		detail: 'Where AI runs. Its output is checked before anything is saved, spend is tracked per request, and if one provider goes down another takes over.',
	},
	{
		id: 'db',
		label: 'PostgreSQL',
		sub: 'schema-per-tenant',
		x: 826,
		y: 226,
		w: 172,
		h: 108,
		glyph: 'db',
		detail: 'The single source of truth for money, stock and attendance. Each customer company is stored in its own isolated space, so one customer\'s data cannot appear in another\'s reports.',
	},
	{
		id: 'vector',
		label: 'pgvector',
		sub: 'semantic search',
		x: 826,
		y: 406,
		w: 172,
		h: 96,
		glyph: 'vector',
		detail: 'Search that understands meaning, so users find the right record even when they do not remember the exact wording.',
	},
	{
		id: 'obs',
		label: 'Observability',
		sub: 'Prometheus · Grafana',
		x: 826,
		y: 58,
		w: 172,
		h: 96,
		glyph: 'chart',
		detail: 'The dashboard that warns the team a problem is forming - usually before a customer notices, and long before anyone raises a support ticket.',
	},
];

/* Column gaps are 34 units; the flow reads from the node boxes, not edge labels. */
export const ARCH_EDGES: ArchEdge[] = [
	{ id: 'e1', from: 'client', to: 'edge', d: 'M180 280 H214', delay: 0 },
	{ id: 'e2', from: 'edge', to: 'api', d: 'M378 280 H412', delay: 0.35 },
	{ id: 'e3', from: 'api', to: 'cache', d: 'M497 226 V154', delay: 1.1 },
	{ id: 'e4', from: 'api', to: 'queue', d: 'M582 280 H616', delay: 0.7 },
	{ id: 'e5', from: 'queue', to: 'worker', d: 'M704 226 V154', delay: 1.4 },
	{ id: 'e6', from: 'queue', to: 'llm', d: 'M704 334 V406', delay: 1.75 },
	{ id: 'e7', from: 'worker', to: 'db', d: 'M792 106 H892 Q912 106 912 126 V226', delay: 2.1, dashed: true },
	{ id: 'e8', from: 'llm', to: 'vector', d: 'M792 454 H826', delay: 2.45 },
	{ id: 'e9', from: 'queue', to: 'db', d: 'M792 280 H826', delay: 2.1 },
	{ id: 'e10', from: 'db', to: 'api', d: 'M826 306 Q770 356 670 356 H552 Q497 356 497 334', delay: 2.8, dashed: true },
	{ id: 'e11', from: 'worker', to: 'obs', d: 'M792 82 H826', delay: 2.45, dashed: true },
	{ id: 'e12', from: 'cache', to: 'worker', d: 'M582 106 H616', delay: 1.75 },
];
