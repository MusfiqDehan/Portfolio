import type { CollectionEntry } from 'astro:content';
import { SITE, CONTACT, SOCIALS } from '../data/site';
import { ROLES } from '../data/roles';
import { EXPERIENCE, EDUCATION } from '../data/experience';
import { SKILL_GROUPS } from '../data/skills';

/**
 * /llms.txt generation.
 *
 * The format is the llmstxt.org convention: an H1, a blockquote summary, optional
 * prose, then H2 sections of links with one-line notes. It is generated from the
 * same data and content collections that render the site, so it cannot drift out
 * of date the way a hand-maintained file would.
 *
 * Two documents are produced:
 *   /llms.txt       an index — cheap to fetch, enough to decide what to read next
 *   /llms-full.txt  every case study and article inlined, so one request is enough
 */

const abs = (path: string) => new URL(path, SITE.url).toString();

type Projects = CollectionEntry<'projects'>[];
type Posts = CollectionEntry<'blog'>[];

const byOrder = (a: CollectionEntry<'projects'>, b: CollectionEntry<'projects'>) => a.data.order - b.data.order;
const byDate = (a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>) =>
	b.data.pubDate.valueOf() - a.data.pubDate.valueOf();

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** Collapse a multi-line string into a single line — link notes must not wrap. */
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * Article bodies link internally with root-relative paths. Those are meaningless
 * once the text is read outside the site, so absolutise them for the full dump.
 */
const absolutiseLinks = (markdown: string) =>
	markdown.replace(/\]\((\/[^)\s]*)\)/g, (_match, path: string) => `](${abs(path)})`);

export function buildLlmsTxt(projects: Projects, posts: Posts, generatedAt: Date): string {
	const current = EXPERIENCE[0].positions[0];
	const out: string[] = [];

	out.push(`# ${SITE.name} — Full Stack, Backend, AI and DevOps Engineer`);
	out.push('');
	out.push(
		`> Full Stack Software Engineer based in ${CONTACT.location}, with 3+ years running systems`,
		`> in production. Builds the software businesses depend on: platforms serving 10,000+ people a day`,
		`> without a bigger server, retail tills that keep selling through internet outages, bulk email that`,
		`> never sends twice, and customer onboarding automated down to a single pipeline run. Works across`,
		`> the whole slice — data model and API through to CI/CD, containers and zero-downtime deployment.`,
		`> Primary stack: Python, Django, Django REST Framework, FastAPI, PostgreSQL, Redis, Celery, Docker,`,
		`> AWS, React and Next.js.`
	);
	out.push('');
	out.push(
		'This is the personal site and engineering weblog of Md. Musfiqur Rahaman (handle: musfiqdehan).',
		'It is a static Astro build: every route returns complete server-rendered HTML with no client-side',
		'routing or hydration required, so a plain HTTP GET is always sufficient. For the full text of every',
		`case study and article in a single request, fetch ${abs('/llms-full.txt')}.`
	);
	out.push('');

	/* ---------------------------------------------------------------- Facts */
	out.push('## Key facts');
	out.push('');
	out.push(`- **Name**: ${SITE.name} (also written Musfiqur Rahaman, Mushfiqur Rahman)`);
	out.push(`- **Current role**: ${current.title} at ${EXPERIENCE[0].name}, ${current.start} to present`);
	out.push(`- **Location**: ${CONTACT.location}, timezone ${CONTACT.timezone}`);
	out.push(`- **Email**: ${CONTACT.email}`);
	out.push(`- **Availability**: ${CONTACT.availability}`);
	out.push(`- **Languages**: English, Bangla`);
	out.push(`- **Roles covered**: ${ROLES.map((r) => r.label).join('; ')}`);
	out.push(
		`- **Education**: ${EDUCATION.map((e) => `${e.degree}, ${e.institution} (${e.start} to ${e.end})`).join('; ')}`
	);
	out.push('');

	/* ----------------------------------------------------------------- Nav */
	out.push('## Pages');
	out.push('');
	out.push(`- [Home](${abs('/')}): Overview, the interactive role console (\`?role=fullstack|backend|ai|devops|software\`), and a live architecture diagram of the systems he builds.`);
	out.push(`- [Work](${abs('/projects')}): ${projects.length} engineering case studies (\`?category=fullstack|backend|ai|devops|software\`), each written as problem, solution and measurable result, opening with a plain-language summary.`);
	out.push(`- [About](${abs('/about')}): Working principles and their business consequences, career timeline, and the same experience mapped onto five job titles.`);
	out.push(`- [Resume](${abs('/resume')}): Full employment history, a role-filterable skill matrix (\`?role=fullstack|backend|ai|devops|software\`), and education.`);
	out.push(`- [Writing](${abs('/blog')}): ${posts.length} long-form engineering articles (\`?category=fullstack|backend|ai|devops|software\`), each opening with a plain-language explanation of the problem and what it costs a business.`);
	out.push(`- [Contact](${abs('/contact')}): Contact channels, working preferences, and FAQ.`);
	out.push('');

	/* ------------------------------------------------------------- Projects */
	out.push('## Projects');
	out.push('');
	for (const p of [...projects].sort(byOrder)) {
		out.push(`- [${p.data.title}](${abs(`/projects/${p.id}`)}): ${oneLine(p.data.summary)} Stack: ${p.data.stack.join(', ')}.`);
	}
	out.push('');

	/* -------------------------------------------------------------- Writing */
	out.push('## Writing');
	out.push('');
	for (const post of [...posts].sort(byDate)) {
		out.push(
			`- [${post.data.title}](${abs(`/blog/${post.id}`)}) (${isoDate(post.data.pubDate)}, ${post.data.readingTime} min): ${oneLine(post.data.description)}`
		);
	}
	out.push('');

	/* ----------------------------------------------------------- Experience */
	out.push('## Experience');
	out.push('');
	for (const company of EXPERIENCE) {
		for (const position of company.positions) {
			out.push(
				`- **${position.title}**, ${company.name} (${position.start} to ${position.end}, ${position.location}): ${oneLine(position.summary)}`
			);
		}
	}
	out.push('');

	/* --------------------------------------------------------------- Skills */
	out.push('## Skills');
	out.push('');
	for (const group of SKILL_GROUPS) {
		out.push(`- **${group.label}**: ${group.skills.map((s) => s.name).join(', ')}`);
	}
	out.push('');

	/* -------------------------------------------------------------- Profiles */
	out.push('## Profiles');
	out.push('');
	for (const s of SOCIALS) {
		out.push(`- [${s.label}](${s.href}): ${s.handle}`);
	}
	out.push('');

	/* ------------------------------------------------------------- Optional */
	out.push('## Optional');
	out.push('');
	out.push(`- [Full text of every page](${abs('/llms-full.txt')}): All case studies and articles inlined as Markdown.`);
	out.push(`- [RSS feed](${abs('/rss.xml')}): New articles.`);
	out.push(`- [Sitemap](${abs('/sitemap-index.xml')}): Every indexable URL.`);
	out.push('');
	out.push(`<!-- generated ${isoDate(generatedAt)} from site content; do not edit by hand -->`);
	out.push('');

	return out.join('\n');
}

export function buildLlmsFullTxt(projects: Projects, posts: Posts, generatedAt: Date): string {
	const out: string[] = [];

	out.push(`# ${SITE.name} — complete site content`);
	out.push('');
	out.push(
		`> Every case study and article from ${SITE.url}, inlined as Markdown so an agent can read the`,
		'> whole site in one request. The index version, with links and one-line summaries, is at',
		`> ${abs('/llms.txt')}.`
	);
	out.push('');
	out.push(`Generated ${isoDate(generatedAt)}. Source of truth is the live site; URLs are canonical.`);
	out.push('');
	out.push('---');
	out.push('');

	out.push('# Projects');
	out.push('');
	for (const p of [...projects].sort(byOrder)) {
		out.push(`## ${p.data.title}`);
		out.push('');
		out.push(`- URL: ${abs(`/projects/${p.id}`)}`);
		out.push(`- Tagline: ${oneLine(p.data.tagline)}`);
		out.push(`- Context: ${p.data.context} (${p.data.period}, status: ${p.data.status})`);
		out.push(`- Primary discipline: ${p.data.primaryRole}`);
		out.push(`- Stack: ${p.data.stack.join(', ')}`);
		if (p.data.metrics.length) {
			out.push(`- Metrics: ${p.data.metrics.map((m) => `${m.value} ${m.label}`).join('; ')}`);
		}
		if (p.data.links.length) {
			out.push(`- Links: ${p.data.links.map((l) => `${l.label} <${l.href}>`).join('; ')}`);
		}
		out.push('');
		out.push('### What I did');
		out.push('');
		for (const h of p.data.highlights) out.push(`- ${h}`);
		out.push('');
		out.push(absolutiseLinks(p.body?.trim() ?? ''));
		out.push('');
		out.push('---');
		out.push('');
	}

	out.push('# Articles');
	out.push('');
	for (const post of [...posts].sort(byDate)) {
		out.push(`## ${post.data.title}`);
		out.push('');
		out.push(`- URL: ${abs(`/blog/${post.id}`)}`);
		out.push(`- Published: ${isoDate(post.data.pubDate)}`);
		if (post.data.updatedDate) out.push(`- Updated: ${isoDate(post.data.updatedDate)}`);
		out.push(`- Topic: ${post.data.kicker} (${post.data.readingTime} min read)`);
		out.push(`- Tags: ${post.data.tags.join(', ')}`);
		out.push(`- Summary: ${oneLine(post.data.description)}`);
		out.push('');
		out.push(absolutiseLinks(post.body?.trim() ?? ''));
		out.push('');
		out.push('---');
		out.push('');
	}

	return out.join('\n');
}

export const TEXT_HEADERS = {
	'Content-Type': 'text/plain; charset=utf-8',
	'Cache-Control': 'public, max-age=3600',
} as const;
