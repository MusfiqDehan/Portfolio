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
		blurb: 'Python is home. Everything else is picked because it fits the job, not because it is fashionable.',
		skills: [
			{ name: 'Python', weight: 4, roles: ['backend', 'ai', 'software', 'fullstack'], note: 'Primary language, 3+ years in production' },
			{ name: 'JavaScript', weight: 3, roles: ['fullstack', 'software'] },
			{ name: 'TypeScript', weight: 3, roles: ['fullstack', 'software'] },
			{ name: 'Bash', weight: 3, roles: ['devops'] },
			{ name: 'C++', weight: 2, roles: ['software'], note: 'Algorithms and problem-solving practice' },
			{ name: 'SQL', weight: 4, roles: ['backend', 'ai'] },
		],
	},
	{
		id: 'backend',
		label: 'Backend & APIs',
		blurb: 'The engine room - where correctness, speed and cost are actually decided.',
		skills: [
			{ name: 'Django', weight: 4, roles: ['backend', 'fullstack'], note: 'Powers SaaS platforms serving many customer companies' },
			{ name: 'Django REST Framework', weight: 4, roles: ['backend', 'fullstack'] },
			{ name: 'FastAPI', weight: 4, roles: ['backend', 'ai'], note: 'High-throughput data and AI services' },
			{ name: 'Flask', weight: 2, roles: ['backend'] },
			{ name: 'WebSocket', weight: 3, roles: ['backend', 'fullstack'], note: 'Live updates without users hitting refresh' },
			{ name: 'Celery', weight: 4, roles: ['backend', 'devops'] },
			{ name: 'Redis Streams', weight: 4, roles: ['backend'], note: 'Retries and recovery so no job is silently lost' },
			{ name: 'RabbitMQ', weight: 2, roles: ['backend', 'devops'] },
		],
	},
	{
		id: 'data',
		label: 'Data & Storage',
		blurb: 'PostgreSQL first. Fewer moving parts means fewer things to break, and a smaller bill.',
		skills: [
			{ name: 'PostgreSQL', weight: 4, roles: ['backend', 'ai', 'devops'], note: 'Job queues and customer isolation without extra services' },
			{ name: 'pgvector', weight: 3, roles: ['ai', 'backend'], note: 'Search by meaning, inside the main database' },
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
		blurb: 'AI treated as a component that can fail - checked, budgeted and never trusted blindly.',
		skills: [
			{ name: 'LangChain', weight: 3, roles: ['ai'] },
			{ name: 'LangGraph', weight: 3, roles: ['ai'] },
			{ name: 'CrewAI', weight: 2, roles: ['ai'] },
			{ name: 'Gemini API', weight: 3, roles: ['ai'], note: 'Natural-language and voice control of customer data' },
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
		blurb: 'Enough front-end craft to deliver the finished feature, not just the half users cannot see.',
		skills: [
			{ name: 'React', weight: 3, roles: ['fullstack'] },
			{ name: 'Next.js', weight: 3, roles: ['fullstack'] },
			{ name: 'React Native', weight: 3, roles: ['fullstack'], note: 'Customer-facing mobile app on the same backend' },
			{ name: 'TailwindCSS', weight: 3, roles: ['fullstack'] },
			{ name: 'HTML & CSS', weight: 4, roles: ['fullstack'] },
			{ name: 'Bootstrap', weight: 2, roles: ['fullstack'] },
		],
	},
	{
		id: 'automation',
		label: 'Automation & Scraping',
		blurb: 'Collecting data at scale without getting blocked, sued, or billed for a browser you did not need.',
		skills: [
			{ name: 'Scrapy', weight: 4, roles: ['ai', 'backend'] },
			{ name: 'Playwright', weight: 3, roles: ['ai', 'backend'], note: 'Used only where cheaper methods fail, to keep costs down' },
			{ name: 'Selenium', weight: 2, roles: ['backend'] },
			{ name: 'Beautiful Soup', weight: 3, roles: ['backend', 'ai'] },
			{ name: 'n8n', weight: 2, roles: ['devops', 'ai'] },
		],
	},
	{
		id: 'cloud',
		label: 'Cloud & DevOps',
		blurb: 'From approved change to live for customers - and back again in one command if needed.',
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
		blurb: 'The habits that let a second, third and fourth engineer join without slowing everything down.',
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
