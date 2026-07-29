import type { RoleId } from './roles';

export type Skill = {
	name: string;
	/** 1–4: how much production weight this has carried. Drives the density bar. */
	weight: 1 | 2 | 3 | 4;
	roles: RoleId[];
	note?: string;
};

export type SkillGroup = {
	id: string;
	label: string;
	blurb: string;
	skills: Skill[];
};

export const SKILL_GROUPS: SkillGroup[] = [
	{
		id: 'languages',
		label: 'Languages',
		blurb: 'Python is home; the rest are chosen per surface.',
		skills: [
			{ name: 'Python', weight: 4, roles: ['backend', 'ai', 'software', 'fullstack'], note: 'Primary language, 3+ yrs in production' },
			{ name: 'JavaScript', weight: 3, roles: ['fullstack', 'software'] },
			{ name: 'TypeScript', weight: 3, roles: ['fullstack', 'software'] },
			{ name: 'Bash', weight: 3, roles: ['devops'] },
			{ name: 'C++', weight: 2, roles: ['software'], note: 'Algorithms & competitive practice' },
			{ name: 'SQL', weight: 4, roles: ['backend', 'ai'] },
		],
	},
	{
		id: 'backend',
		label: 'Backend & APIs',
		blurb: 'Where most of the hard problems actually live.',
		skills: [
			{ name: 'Django', weight: 4, roles: ['backend', 'fullstack'], note: 'Multi-tenant SaaS, schema-per-tenant' },
			{ name: 'Django REST Framework', weight: 4, roles: ['backend', 'fullstack'] },
			{ name: 'FastAPI', weight: 4, roles: ['backend', 'ai'], note: 'Async crawl + inference services' },
			{ name: 'Flask', weight: 2, roles: ['backend'] },
			{ name: 'WebSocket', weight: 3, roles: ['backend', 'fullstack'], note: 'Live notifications & activity feeds' },
			{ name: 'Celery', weight: 4, roles: ['backend', 'devops'] },
			{ name: 'Redis Streams', weight: 4, roles: ['backend'], note: 'Consumer groups, DLQ, reclaim' },
			{ name: 'RabbitMQ', weight: 2, roles: ['backend', 'devops'] },
		],
	},
	{
		id: 'data',
		label: 'Data & Storage',
		blurb: 'Postgres first. Reach for another engine only when Postgres says no.',
		skills: [
			{ name: 'PostgreSQL', weight: 4, roles: ['backend', 'ai', 'devops'], note: 'SKIP LOCKED queues, schema isolation' },
			{ name: 'pgvector', weight: 3, roles: ['ai', 'backend'], note: 'Versioned BGE-M3 embeddings' },
			{ name: 'Redis', weight: 4, roles: ['backend', 'devops'] },
			{ name: 'PgBouncer', weight: 3, roles: ['devops', 'backend'] },
			{ name: 'MySQL', weight: 2, roles: ['backend'] },
			{ name: 'MongoDB', weight: 2, roles: ['backend'] },
			{ name: 'SQLite', weight: 2, roles: ['backend', 'software'] },
		],
	},
	{
		id: 'ai',
		label: 'AI Engineering',
		blurb: 'Model calls treated like any other unreliable network dependency.',
		skills: [
			{ name: 'LangChain', weight: 3, roles: ['ai'] },
			{ name: 'LangGraph', weight: 3, roles: ['ai'] },
			{ name: 'CrewAI', weight: 2, roles: ['ai'] },
			{ name: 'Gemini API', weight: 3, roles: ['ai'], note: 'Agentic contact management' },
			{ name: 'Ollama', weight: 2, roles: ['ai'] },
			{ name: 'BGE-M3 Embeddings', weight: 3, roles: ['ai'] },
			{ name: 'Scikit-learn', weight: 3, roles: ['ai'] },
			{ name: 'Pandas', weight: 3, roles: ['ai'] },
			{ name: 'NumPy', weight: 3, roles: ['ai'] },
			{ name: 'Matplotlib', weight: 2, roles: ['ai'] },
		],
	},
	{
		id: 'frontend',
		label: 'Frontend',
		blurb: 'Enough craft to ship the whole slice without a hand-off.',
		skills: [
			{ name: 'React', weight: 3, roles: ['fullstack'] },
			{ name: 'Next.js', weight: 3, roles: ['fullstack'] },
			{ name: 'React Native', weight: 3, roles: ['fullstack'], note: 'Member-facing mobile app' },
			{ name: 'TailwindCSS', weight: 3, roles: ['fullstack'] },
			{ name: 'HTML & CSS', weight: 4, roles: ['fullstack'] },
			{ name: 'Bootstrap', weight: 2, roles: ['fullstack'] },
		],
	},
	{
		id: 'automation',
		label: 'Automation & Scraping',
		blurb: 'Politeness budgets, SSRF guards and a browser only when HTTP fails.',
		skills: [
			{ name: 'Scrapy', weight: 4, roles: ['ai', 'backend'] },
			{ name: 'Playwright', weight: 3, roles: ['ai', 'backend'], note: 'Fallback renderer for JS-heavy sources' },
			{ name: 'Selenium', weight: 2, roles: ['backend'] },
			{ name: 'Beautiful Soup', weight: 3, roles: ['backend', 'ai'] },
			{ name: 'n8n', weight: 2, roles: ['devops', 'ai'] },
		],
	},
	{
		id: 'cloud',
		label: 'Cloud & DevOps',
		blurb: 'From merged commit to running container, with a way back.',
		skills: [
			{ name: 'Docker', weight: 4, roles: ['devops'] },
			{ name: 'GitHub Actions', weight: 4, roles: ['devops', 'software'] },
			{ name: 'Traefik', weight: 3, roles: ['devops'] },
			{ name: 'Nginx', weight: 3, roles: ['devops'] },
			{ name: 'Cloudflare', weight: 3, roles: ['devops'] },
			{ name: 'AWS (SES, S3, EC2)', weight: 3, roles: ['devops', 'backend'] },
			{ name: 'Linux / VPS / SSH', weight: 4, roles: ['devops'] },
			{ name: 'Prometheus', weight: 3, roles: ['devops'] },
			{ name: 'Grafana', weight: 3, roles: ['devops'] },
			{ name: 'Git & GitHub', weight: 4, roles: ['devops', 'software'] },
		],
	},
	{
		id: 'practice',
		label: 'Practice & Process',
		blurb: 'The habits that make a second engineer possible.',
		skills: [
			{ name: 'SDLC', weight: 3, roles: ['software'] },
			{ name: 'AIDLC', weight: 3, roles: ['software', 'ai'] },
			{ name: 'TDD', weight: 3, roles: ['software'] },
			{ name: 'Agile', weight: 3, roles: ['software'] },
			{ name: 'Jira', weight: 3, roles: ['software'] },
			{ name: 'Asana', weight: 2, roles: ['software'] },
			{ name: 'GitHub Projects', weight: 3, roles: ['software'] },
		],
	},
];

export const ALL_SKILLS = SKILL_GROUPS.flatMap((g) => g.skills);

/** Marquee ticker content for the hero band. */
export const STACK_TICKER = [
	'Python',
	'Django',
	'FastAPI',
	'PostgreSQL',
	'Redis Streams',
	'Celery',
	'pgvector',
	'Docker',
	'Traefik',
	'AWS',
	'Next.js',
	'React Native',
	'LangGraph',
	'Scrapy',
	'Playwright',
	'Prometheus',
	'Grafana',
	'Cloudflare',
	'PgBouncer',
	'WebSocket',
];
