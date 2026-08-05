export const SITE = {
	url: 'https://musfiqdehan.com',
	name: 'Md. Musfiqur Rahaman',
	shortName: 'Musfiq',
	handle: 'musfiqdehan',
	title: 'Md. Musfiqur Rahaman - Full Stack, Backend, AI & DevOps Engineer',
	tagline: 'I build software that keeps working when the business depends on it.',
	description:
		'Md. Musfiqur Rahaman is a Senior Full Stack Software Engineer in Dhaka, Bangladesh. He builds SaaS platforms that serve 10,000+ daily users without downtime, sell offline when the internet drops, and onboard a new customer in a pipeline run instead of a working day - using Python, Django, FastAPI, PostgreSQL, Redis, Docker and AWS.',
	locale: 'en_US',
	lang: 'en',
	themeColor: '#070B14',
	twitter: '@musfiqdehan',
} as const;

export const CONTACT = {
	email: 'musfiqdehan@gmail.com',
	phone: '+8801945475300',
	phoneHref: 'tel:+8801945475300',
	location: 'Badda, Dhaka, Bangladesh',
	locality: 'Dhaka',
	country: 'Bangladesh',
	countryCode: 'BD',
	timezone: 'Asia/Dhaka (UTC+6)',
	availability: 'Open to work - backend, platform, AI and full stack engineering',
} as const;

export type SocialLink = {
	label: string;
	href: string;
	handle: string;
	icon: 'github' | 'linkedin' | 'leetcode' | 'mail' | 'phone' | 'globe' | 'rss';
};

export const SOCIALS: SocialLink[] = [
	{ label: 'GitHub', href: 'https://github.com/musfiqdehan', handle: '@musfiqdehan', icon: 'github' },
	{ label: 'LinkedIn', href: 'https://linkedin.com/in/musfiqdehan', handle: 'in/musfiqdehan', icon: 'linkedin' },
	{ label: 'LeetCode', href: 'https://leetcode.com/musfiqdehan', handle: '@musfiqdehan', icon: 'leetcode' },
	{ label: 'Email', href: 'mailto:musfiqdehan@gmail.com', handle: 'musfiqdehan@gmail.com', icon: 'mail' },
];

export type NavItem = {
	label: string;
	href: string;
	hint: string;
	/** Icon key for the mobile bottom tab bar. */
	icon: 'home' | 'briefcase' | 'user' | 'book' | 'pen' | 'mail';
	/** Shorter label for the tab bar, where six items share the viewport width. */
	short?: string;
};

export const NAV: NavItem[] = [
	{ label: 'Home', href: '/', hint: 'What I build, and what it changes', icon: 'home' },
	{ label: 'Work', href: '/projects', hint: 'The problem, the fix, the result', icon: 'briefcase' },
	{ label: 'About', href: '/about', hint: 'How I work, and why', icon: 'user' },
	{ label: 'Resume', href: '/resume', hint: 'Experience, skills, education', icon: 'book', short: 'CV' },
	{ label: 'Writing', href: '/blog', hint: 'Lessons paid for in production', icon: 'pen' },
	{ label: 'Contact', href: '/contact', hint: 'Start a conversation', icon: 'mail' },
];

/** Rotating headline roles - the five hats this site has to cover. */
export const ROLE_TITLES = [
	'Full Stack Software Engineer',
	'Backend Engineer',
	'AI Engineer',
	'DevOps Engineer',
	'Software Engineer',
] as const;
