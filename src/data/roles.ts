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
		accent: '#BEDBB6',
		accentSoft: 'rgba(242, 154, 114, 0.16)',
		glyph: 'layers',
		headline: 'One engineer, from the idea to the thing customers use.',
		summary:
			'Give me a business problem described in plain language and I hand back a working, deployed feature - the database behind it, the interface people click, the automation that runs overnight, and the release that puts it live. Fewer hand-offs means fewer misunderstandings and a shorter path from decision to revenue. Four products in production, three of them serving several customer companies from one system.',
		nodes: ['client', 'edge', 'api', 'db'],
		capabilities: [
			{
				title: 'Interfaces built around the business, not the database',
				detail:
					'I model the product the way the people running it describe it, so a request like "let branch managers see last month, not last year" is a small change rather than a rewrite. The API is versioned, documented and permission-aware, so other teams build on it without waiting on me.',
			},
			{
				title: 'Web and mobile from one codebase-side contract',
				detail:
					'Dashboards, onboarding flows and admin screens in React, Next.js and React Native - one backend serving all of them. Half the maintenance cost, and no drift where the app tells a customer something different from the website.',
			},
			{
				title: 'Requirement to release, with nothing lost in between',
				detail:
					'I sit in the requirements conversation, turn it into a data model and a delivery plan, then stay responsible for it in production. Being in that loop end to end is why I now lead junior engineers through the same process.',
			},
		],
		proof: [
			{ metric: '4', label: 'products taken from idea to live customers' },
			{ metric: '1 API', label: 'serving web, mobile and hardware alike', project: 'fitpulse' },
			{ metric: '10k+', label: 'people using it every day', project: 'fitpulse' },
		],
		stack: ['Django', 'DRF', 'FastAPI', 'React', 'Next.js', 'React Native', 'TypeScript', 'PostgreSQL', 'WebSocket'],
	},
	{
		id: 'backend',
		label: 'Backend Engineer',
		short: 'Backend',
		accent: '#91CFC3',
		accentSoft: 'rgba(82, 214, 202, 0.16)',
		glyph: 'server',
		headline: 'The part nobody sees, and nobody forgives when it is wrong.',
		summary:
			'Sales figures, attendance records, stock counts, payments - these are the numbers a business argues about. My job is making sure they are right when two people act at the same second, when a server dies halfway through a job, and when the same instruction arrives twice. Customers never notice this work; they only notice its absence.',
		nodes: ['api', 'queue', 'worker', 'db', 'cache'],
		capabilities: [
			{
				title: 'Work that finishes even when a server does not',
				detail:
					'Jobs are claimed on a timed lease instead of being handed out and forgotten. If the machine processing one crashes, the job returns to the queue automatically and another picks it up. The business impact: a crash costs a few minutes of delay, not a lost day of processing and a manual clean-up.',
			},
			{
				title: 'Nothing processed twice, nothing quietly lost',
				detail:
					'Every step in a pipeline retries on failure, backs off when a source is struggling, and parks whatever it truly cannot handle where a human can see it. Each step is written so a repeated message produces the same result - which is why a retry never double-charges a customer or double-counts a shift.',
			},
			{
				title: 'One customer can never see another customer',
				detail:
					'Each client company gets its own isolated database schema and its own domain, with per-branch access inside it. Isolation is enforced by the database rather than by a filter a developer has to remember - so the worst kind of incident in shared software becomes structurally impossible rather than merely unlikely.',
			},
			{
				title: 'Payment and vendor integrations that stay swappable',
				detail:
					'SSLCommerz, Stripe, Twilio, Google OAuth, AWS SES and ZKTeco biometric hardware, each behind a common interface. Changing provider - for price, coverage or an outage - is a configuration change instead of a project.',
			},
		],
		proof: [
			{ metric: 'No lost work', label: 'when a worker crashes mid-job', project: 'newscrawl' },
			{ metric: '~90%', label: 'of duplicate content removed at near-zero cost', project: 'newscrawl' },
			{ metric: 'Structural', label: 'customer isolation, enforced by the database', project: 'fitpulse' },
		],
		stack: ['Python', 'Django', 'DRF', 'FastAPI', 'PostgreSQL', 'Redis Streams', 'Celery', 'RabbitMQ', 'pgvector', 'WebSocket'],
	},
	{
		id: 'ai',
		label: 'AI Engineer',
		short: 'AI',
		accent: '#DFBCA7',
		accentSoft: 'rgba(238, 146, 181, 0.16)',
		glyph: 'spark',
		headline: 'AI features you can safely point at real customer data.',
		summary:
			'Most AI demos work once and fall over in production, because a language model is confident even when it is wrong. I build the boundary around it: the model suggests, the application checks and decides. That is the difference between a feature a company can actually launch and one that stays a prototype. My research background is NLP - a Bengali–English word alignment thesis - and my production work is making models behave like dependable software.',
		nodes: ['worker', 'llm', 'vector', 'db'],
		capabilities: [
			{
				title: 'The model proposes; the application decides',
				detail:
					'An AI assistant can read a request like "tag everyone who opened the March campaign as warm" and prepare the change - but it never writes to the database itself. The application validates the proposal and applies the same permission rules a human would face. A misunderstood instruction becomes a rejected suggestion, not a corrupted customer list.',
			},
			{
				title: 'Output that is checked before it is trusted',
				detail:
					'Every model response is validated against a declared structure. Anything malformed is retried with correction rather than saved and discovered later by a customer. Bad AI output stops at the door instead of quietly polluting reports.',
			},
			{
				title: 'One provider failing does not stop the product',
				detail:
					'Model calls route across multiple providers with automatic failover, so a rate limit or outage slows the pipeline instead of taking the feature offline. Token spend is recorded per call and per document, so "what does this feature cost us per month?" is a query rather than a guess.',
			},
			{
				title: 'Search that understands meaning, not just keywords',
				detail:
					'Semantic search over stored content, with cheap filters in front so the expensive comparison only runs where it can change the answer. Users find the right item when they do not know the exact words; the infrastructure bill stays flat.',
			},
			{
				title: 'Bangla and English in the same pipeline',
				detail:
					'One system handling both languages end to end - extraction, duplicate detection and search - which matters for any product serving a market where customers switch scripts mid-sentence.',
			},
		],
		proof: [
			{ metric: 'Never writes', label: 'the AI proposes, the app authorises', project: 'ecamp' },
			{ metric: '2 languages', label: 'through one pipeline, Bangla and English', project: 'newscrawl' },
			{ metric: 'Per-call', label: 'AI cost tracked, so spend is predictable', project: 'newscrawl' },
		],
		stack: ['LangChain', 'LangGraph', 'CrewAI', 'Gemini API', 'Ollama', 'BGE-M3', 'pgvector', 'Scikit-learn', 'Pandas', 'NumPy'],
	},
	{
		id: 'devops',
		label: 'DevOps Engineer',
		short: 'DevOps',
		accent: '#E9CE91',
		accentSoft: 'rgba(242, 193, 92, 0.16)',
		glyph: 'infra',
		headline: 'Release on a Tuesday afternoon, not at midnight.',
		summary:
			'Teams postpone releases because releases hurt - the site blinks, someone has to babysit it, and rolling back is a panic. I remove that cost. New versions go out while customers keep using the product, a bad build never receives traffic, and going back to the previous version is one command. Shipping stops being an event and becomes a habit, which is how features reach customers faster.',
		nodes: ['edge', 'cache', 'api', 'worker', 'obs'],
		capabilities: [
			{
				title: 'Releases customers never notice',
				detail:
					'The new version starts and proves itself healthy before a single user is sent to it; the old one is retired only afterwards. No maintenance windows, no 502 errors, no out-of-hours deployments - and a rollback is redeploying the previous version, deliberately boring.',
			},
			{
				title: 'A new customer live in a pipeline run, not a working day',
				detail:
					'Automated pipelines provision, migrate and release each customer environment across VPS, AWS and other clouds. Onboarding stops competing with engineering time, which makes selling to the next customer cheaper than selling to the last one.',
			},
			{
				title: 'More users on the hardware you already pay for',
				detail:
					'Connection pooling, caching and query work come before bigger servers. On one platform that carried growth to 10,000+ daily users without an infrastructure upgrade - the cheapest capacity is the capacity you stop wasting.',
			},
			{
				title: 'Problems found before customers report them',
				detail:
					'Dashboards track the few numbers that actually predict an incident - queue backlog, stage latency, error rates. The team hears about a slowdown from a chart, not from a support ticket or an angry tweet.',
			},
			{
				title: 'Shipping software as a one-command job',
				detail:
					'Tagging a release triggers everything else: tests, version numbering, changelog, and publishing to every distribution channel. Nothing depends on someone remembering a step at 11pm.',
			},
		],
		proof: [
			{ metric: '0s', label: 'downtime during a release', project: 'fitpulse' },
			{ metric: '1 pipeline run', label: 'to stand up a new customer environment' },
			{ metric: 'Before support', label: 'incidents caught by dashboards first', project: 'newscrawl' },
		],
		stack: ['Docker', 'GitHub Actions', 'Traefik', 'Nginx', 'Cloudflare', 'AWS', 'Redis', 'PgBouncer', 'Prometheus', 'Grafana', 'Linux', 'Bash'],
	},
	{
		id: 'software',
		label: 'Software Engineer',
		short: 'Engineering',
		accent: '#B2D291',
		accentSoft: 'rgba(148, 214, 122, 0.16)',
		glyph: 'craft',
		headline: 'Work that still makes sense after I have left the room.',
		summary:
			'Software gets expensive when only one person understands it. I build so the opposite is true: shared building blocks that make the fifth feature cheaper than the first, architecture written down where the team can read it, and juniors coached until they can make the decision without me. The commercial version of that sentence is lower key-person risk and a shorter ramp-up for every new hire.',
		nodes: ['client', 'api', 'worker', 'db', 'obs'],
		capabilities: [
			{
				title: 'The fifth feature costs less than the first',
				detail:
					'Shared components and common layers extracted across projects, so each new requirement reuses proven parts instead of adding another variation to maintain. Delivery gets faster over the life of a product rather than slower.',
			},
			{
				title: 'Growing the engineers around me',
				detail:
					'Leading junior developers, reviewing designs before code is written, and running knowledge-sharing sessions - so good decisions get repeated by the team instead of re-explained by me.',
			},
			{
				title: 'Documentation that removes the bus factor',
				detail:
					'Architecture notes and decision records kept next to the code. A new engineer becomes productive in days rather than weeks, and nobody has to reverse-engineer why something was built the way it was.',
			},
			{
				title: 'Open source held to a public standard',
				detail:
					'Data Preprocessors on PyPI: strict versioning, automatic changelogs and reproducible builds, published to three channels. When strangers depend on your code, sloppy releases become other people\'s outages - a discipline I now apply to internal systems too.',
			},
		],
		proof: [
			{ metric: 'Public', label: 'package other developers install and rely on', project: 'data-preprocessors' },
			{ metric: 'Mentoring', label: 'junior engineers across two companies' },
			{ metric: "Master's", label: 'in IT while shipping full time, University of Dhaka' },
		],
		stack: ['Python', 'TypeScript', 'C++', 'Git', 'TDD', 'Agile', 'SDLC', 'Poetry', 'Jira', 'GitHub Projects'],
	},
];

export const ROLE_MAP: Record<RoleId, Role> = Object.fromEntries(ROLES.map((r) => [r.id, r])) as Record<RoleId, Role>;
