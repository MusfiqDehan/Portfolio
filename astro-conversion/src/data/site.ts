export const SITE = {
	url: 'https://musfiqdehan.com',
	name: 'Md. Musfiqur Rahaman',
	shortName: 'Musfiq',
	handle: 'musfiqdehan',
	title: 'Md. Musfiqur Rahaman - Full Stack, Backend, AI & DevOps Engineer',
	tagline: 'I design and operate the systems behind the product.',
	description:
		'Md. Musfiqur Rahaman is a Full Stack Software Engineer in Dhaka, Bangladesh with 3+ years building multi-tenant SaaS, distributed crawlers and AI pipelines with Python, Django, FastAPI, PostgreSQL, Redis, Docker and AWS.',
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
	availability: 'Open to Software / Backend / DevOps / AI Engineering conversations',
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
	{ label: 'Home', href: '/', hint: 'The system at a glance', icon: 'home' },
	{ label: 'Work', href: '/projects', hint: 'Systems I designed and shipped', icon: 'briefcase' },
	{ label: 'About', href: '/about', hint: 'How I got here', icon: 'user' },
	{ label: 'Resume', href: '/resume', hint: 'Roles, stack, education', icon: 'book', short: 'CV' },
	{ label: 'Writing', href: '/blog', hint: 'Engineering notes', icon: 'pen' },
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
