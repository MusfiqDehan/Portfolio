/**
 * The five engineering identities the site has to communicate.
 * Each role owns an accent colour, a set of architecture nodes it "lights up"
 * in the hero diagram, and hard proof pulled from real shipped work.
 */

export type RoleId = 'fullstack' | 'backend' | 'ai' | 'devops' | 'software';

export type Role = {
	id: RoleId;
	label: string;
	short: string;
	accent: string;
	accentSoft: string;
	glyph: string;
	headline: string;
	summary: string;
	/** Architecture node ids this role owns - drives the hero diagram highlight. */
	nodes: string[];
	capabilities: { title: string; detail: string }[];
	proof: { metric: string; label: string; project?: string }[];
	stack: string[];
};

export const ROLES: Role[] = [
	{
		id: 'fullstack',
		label: 'Full Stack Software Engineer',
		short: 'Full Stack',
		accent: '#8B5CF6',
		accentSoft: 'rgba(139, 92, 246, 0.16)',
		glyph: 'layers',
		headline: 'One person, the whole vertical slice.',
		summary:
			'I take a feature from an ambiguous requirement to a deployed, observable slice - schema, API, UI state, background jobs and the release that carries it. Three products in production, two of them multi-tenant SaaS with a web app and a mobile client on the same API.',
		nodes: ['client', 'edge', 'api', 'db'],
		capabilities: [
			{
				title: 'Product-shaped API design',
				detail:
					'RESTful resources modelled on the domain, not the ORM - versioned, paginated, permission-aware, and documented well enough that the frontend team never has to read my code.',
			},
			{
				title: 'React & Next.js front ends on my own contracts',
				detail:
					'Dashboards, onboarding flows and admin surfaces in React, Next.js and React Native, wired to WebSocket channels for live state instead of polling.',
			},
			{
				title: 'Requirement → architecture → delivery',
				detail:
					'I sit in the requirements conversation, translate it into a data model and a delivery plan, then own it end to end. That loop is why I lead junior engineers today.',
			},
		],
		proof: [
			{ metric: '3', label: 'production platforms owned end to end' },
			{ metric: 'Web + Mobile', label: 'clients served from one Django API', project: 'fitssort' },
			{ metric: '10k+', label: 'daily active users supported', project: 'fitssort' },
		],
		stack: ['Django', 'DRF', 'FastAPI', 'React', 'Next.js', 'React Native', 'TypeScript', 'PostgreSQL', 'WebSocket'],
	},
	{
		id: 'backend',
		label: 'Backend Engineer',
		short: 'Backend',
		accent: '#22D3EE',
		accentSoft: 'rgba(34, 211, 238, 0.16)',
		glyph: 'server',
		headline: 'Correctness under concurrency is the whole job.',
		summary:
			'Most of my hardest work lives below the API: lease-based work queues, at-least-once stream processing, schema-per-tenant isolation, and the transactional edges where those meet. I reach for Postgres primitives before I reach for another service.',
		nodes: ['api', 'queue', 'worker', 'db', 'cache'],
		capabilities: [
			{
				title: 'Distributed work coordination',
				detail:
					'A crash-safe URL frontier on PostgreSQL using FOR UPDATE SKIP LOCKED - priority scheduling, exponential backoff, lease expiry and reaping, so a worker dying mid-fetch costs one lease instead of the queue.',
			},
			{
				title: 'At-least-once messaging that actually holds',
				detail:
					'Redis Streams with consumer groups, delayed retries, dead-letter queues and stale-message reclaim across cleaning → LLM → embedding stages. Idempotent handlers, because at-least-once means duplicates are a certainty.',
			},
			{
				title: 'Multi-tenant data isolation',
				detail:
					'Schema-per-tenant Postgres with custom domains, plus branch-level scoping inside each tenant and RBAC that resolves against plan, role and resource together.',
			},
			{
				title: 'Integration surface',
				detail:
					'SSLCommerz, Stripe, Twilio, Google OAuth, AWS SES webhooks and ZKTeco biometric hardware - each behind an interface so the vendor stays swappable.',
			},
		],
		proof: [
			{ metric: 'SKIP LOCKED', label: 'lease-based frontier, no external queue', project: 'newscrawl' },
			{ metric: '4-stage', label: 'deduplication pipeline that short-circuits', project: 'newscrawl' },
			{ metric: 'Schema/tenant', label: 'isolation with custom domains', project: 'fitssort' },
		],
		stack: ['Python', 'Django', 'DRF', 'FastAPI', 'PostgreSQL', 'Redis Streams', 'Celery', 'RabbitMQ', 'pgvector', 'WebSocket'],
	},
	{
		id: 'ai',
		label: 'AI Engineer',
		short: 'AI',
		accent: '#F472B6',
		accentSoft: 'rgba(244, 114, 182, 0.16)',
		glyph: 'spark',
		headline: 'LLMs are unreliable subsystems. I engineer around that.',
		summary:
			'My NLP background is academic - a Bengali↔English word alignment thesis on multilingual BERT - but my LLM work is operational: schema-validated extraction, provider fallback, cost tracking, versioned embeddings and semantic search that has to answer in production latency.',
		nodes: ['worker', 'llm', 'vector', 'db'],
		capabilities: [
			{
				title: 'Schema-validated extraction',
				detail:
					'Every model call returns against a declared schema. Invalid output is a retry with repair context, not a 500 - and never an unchecked write to the database.',
			},
			{
				title: 'Provider fallback & cost accounting',
				detail:
					'Multi-provider routing with automatic failover and per-call token/cost tracking, so a rate limit degrades quality instead of taking the pipeline down.',
			},
			{
				title: 'Semantic search on pgvector',
				detail:
					'Versioned BGE-M3 embeddings served through pgvector, with SimHash banding in front so the expensive semantic comparison only runs on genuine near-duplicates.',
			},
			{
				title: 'Agentic interfaces with guardrails',
				detail:
					'Gemini-powered contact management driven by natural language and voice, where the agent proposes structured operations and the application layer validates and executes them.',
			},
			{
				title: 'Multilingual by design',
				detail:
					'Bangla and English through the same pipeline - tokenisation, dedup thresholds and embeddings all chosen to survive script and morphology differences.',
			},
		],
		proof: [
			{ metric: 'BGE-M3', label: 'versioned embeddings + pgvector search', project: 'newscrawl' },
			{ metric: 'Bangla + EN', label: 'multilingual extraction pipeline', project: 'newscrawl' },
			{ metric: 'Gemini', label: 'agentic contact management', project: 'ecamp' },
		],
		stack: ['LangChain', 'LangGraph', 'CrewAI', 'Gemini API', 'Ollama', 'BGE-M3', 'pgvector', 'Scikit-learn', 'Pandas', 'NumPy'],
	},
	{
		id: 'devops',
		label: 'DevOps Engineer',
		short: 'DevOps',
		accent: '#FBBF24',
		accentSoft: 'rgba(251, 191, 36, 0.16)',
		glyph: 'infra',
		headline: 'If I built it, I can deploy it, watch it and roll it back.',
		summary:
			'I own the path from a merged commit to a running container behind Traefik and Cloudflare - multi-tenant provisioning included. Zero-downtime is a deployment property I design for, not a thing I hope for.',
		nodes: ['edge', 'cache', 'api', 'worker', 'obs'],
		capabilities: [
			{
				title: 'Multi-tenant CI/CD',
				detail:
					'GitHub Actions pipelines that provision, migrate and release per tenant across VPS, AWS and other cloud targets - so onboarding a customer is a pipeline run, not an afternoon.',
			},
			{
				title: 'Zero-downtime releases',
				detail:
					'Rolling container swaps behind Traefik and Nginx with health gating, so a bad build never becomes a bad request.',
			},
			{
				title: 'Capacity engineering',
				detail:
					'PgBouncer for connection pressure, Redis for read amplification and hot state, and query-level work before hardware - 10k+ DAU held without over-provisioning.',
			},
			{
				title: 'Observability',
				detail: 'Prometheus and Grafana wired to the queue depths and stage latencies that actually predict incidents.',
			},
			{
				title: 'Release automation for packages',
				detail:
					'Tag-driven semantic versioning with generated changelogs, publishing to PyPI, GitHub Packages and Docker Hub from one workflow.',
			},
		],
		proof: [
			{ metric: 'Zero-downtime', label: 'deploys behind Traefik + Nginx', project: 'fitssort' },
			{ metric: 'Multi-tenant', label: 'CI/CD provisioning pipelines' },
			{ metric: 'Prometheus', label: 'metrics on every pipeline stage', project: 'newscrawl' },
		],
		stack: ['Docker', 'GitHub Actions', 'Traefik', 'Nginx', 'Cloudflare', 'AWS', 'Redis', 'PgBouncer', 'Prometheus', 'Grafana', 'Linux', 'Bash'],
	},
	{
		id: 'software',
		label: 'Software Engineer',
		short: 'Engineering',
		accent: '#A3E635',
		accentSoft: 'rgba(163, 230, 53, 0.16)',
		glyph: 'craft',
		headline: 'The part that outlives the sprint.',
		summary:
			'Reusable abstractions, written-down architecture, tests where they earn their keep, and mentoring so decisions survive me. A Master\'s in IT alongside full-time delivery, and an open-source package on PyPI that forced me to take versioning seriously.',
		nodes: ['client', 'api', 'worker', 'db', 'obs'],
		capabilities: [
			{
				title: 'Abstractions that get reused',
				detail:
					'Shared components and common layers extracted across projects - the reason feature three in a codebase costs less than feature one.',
			},
			{
				title: 'Technical leadership',
				detail:
					'Leading junior engineers, reviewing designs before code, and running knowledge-sharing so the architecture lives in more than one head.',
			},
			{
				title: 'Documentation as infrastructure',
				detail:
					'Architecture docs and decision records maintained alongside the code - onboarding time is a measurable engineering output.',
			},
			{
				title: 'Open source discipline',
				detail:
					'Data Preprocessors on PyPI: semantic versioning, automated changelogs, reproducible Poetry builds, published to three registries.',
			},
		],
		proof: [
			{ metric: 'PyPI', label: 'published open-source package', project: 'Data Preprocessors' },
			{ metric: 'Mentoring', label: 'junior engineers across two companies' },
			{ metric: "Master's", label: 'in IT, University of Dhaka' },
		],
		stack: ['Python', 'TypeScript', 'C++', 'Git', 'TDD', 'Agile', 'SDLC', 'Poetry', 'Jira', 'GitHub Projects'],
	},
];

export const ROLE_MAP: Record<RoleId, Role> = Object.fromEntries(ROLES.map((r) => [r.id, r])) as Record<RoleId, Role>;
