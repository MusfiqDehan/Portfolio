import type { RoleId } from './roles';

export type Position = {
	title: string;
	start: string;
	end: string;
	startISO: string;
	endISO?: string;
	current?: boolean;
	location: string;
	summary: string;
	highlights: string[];
	roles: RoleId[];
};

export type Company = {
	id: string;
	name: string;
	url?: string;
	kind: string;
	image?: string;
	positions: Position[];
};

export const EXPERIENCE: Company[] = [
	{
		id: 'techforing',
		name: 'TechForing Ltd.',
		kind: 'Cybersecurity & SaaS products',
		image: '/media/hero/techforing',
		positions: [
			{
				title: 'Senior Full Stack Software Engineer',
				start: 'Jan 2026',
				end: 'Present',
				startISO: '2026-01',
				current: true,
				location: 'DOHS Baridhara, Dhaka',
				summary:
					'Technical leadership on a multi-tenant SaaS platform: breaking a monolith into services, automating tenant provisioning, and bringing AI into the internal development loop.',
				highlights: [
					'Provided technical leadership to junior engineers and drove delivery of scalable SaaS platform capabilities.',
					'Migrated legacy monoliths into modular microservices, improving reusability, scalability and maintainability.',
					'Integrated AI-driven workflows into internal systems, accelerating development and improving team productivity.',
					'Built multi-tenant CI/CD and deployment pipelines for rapid SaaS provisioning across VPS, AWS and other cloud platforms.',
					'Designed dynamic onboarding workflows that reduced manual provisioning and improved customer activation.',
					'Improved engineering efficiency through architecture documentation and knowledge-sharing initiatives.',
				],
				roles: ['fullstack', 'devops', 'ai', 'software'],
			},
			{
				title: 'Full Stack Software Engineer',
				start: 'Jan 2025',
				end: 'Dec 2025',
				startISO: '2025-01',
				endISO: '2025-12',
				location: 'DOHS Baridhara, Dhaka',
				summary:
					'Owned the communication and attendance surfaces of the product line, plus the third-party integrations everything else depended on.',
				highlights: [
					'Implemented email, push, SMS and WhatsApp communication capabilities across products.',
					'Developed a fully customizable multi-branch, multi-device attendance engine with payroll integration for late, leave and overtime handling.',
					'Integrated third-party platforms including SSLCommerz, Stripe, Twilio and Google OAuth.',
					'Improved platform configurability and operational flexibility, reducing deployment risks.',
					'Delivered scalable APIs and platform capabilities through close collaboration with product and frontend teams.',
				],
				roles: ['fullstack', 'backend'],
			},
		],
	},
	{
		id: 'nimusoft',
		name: 'Nimusoft Technologies Ltd.',
		kind: 'Product engineering studio',
		image: '/media/hero/nimusoft',
		positions: [
			{
				title: 'Software Engineer',
				start: 'May 2024',
				end: 'Dec 2024',
				startISO: '2024-05',
				endISO: '2024-12',
				location: 'Middle Badda, Dhaka',
				summary:
					'Moved from executing tickets to shaping systems - requirements with leadership, architecture decisions, and end-to-end ownership across several products.',
				highlights: [
					'Collaborated with leadership to gather requirements and define scalable system architectures.',
					'Led junior developers and owned end-to-end delivery of production features across multiple projects.',
					'Improved maintainability by introducing reusable components and shared abstractions.',
					'Enhanced deployment workflows and environment management for reliable releases.',
					'Participated in architecture discussions and production issue resolution.',
				],
				roles: ['software', 'fullstack', 'devops'],
			},
			{
				title: 'Associate Software Engineer',
				start: 'Jan 2024',
				end: 'Apr 2024',
				startISO: '2024-01',
				endISO: '2024-04',
				location: 'Middle Badda, Dhaka',
				summary: 'Django application work with a deliberate bias toward shared, reusable building blocks.',
				highlights: [
					'Developed and maintained Django applications and reusable shared components.',
					'Improved code quality through common abstractions and standardized practices.',
					'Assisted with deployment automation and environment configuration.',
				],
				roles: ['backend', 'software'],
			},
		],
	},
	{
		id: 'nsusn',
		name: 'NSU StartUps Next',
		url: 'https://www.northsouth.edu/',
		kind: 'North South University startup incubator',
		image: '/media/hero/nsusn',
		positions: [
			{
				title: 'Software Engineer Intern',
				start: 'Jul 2023',
				end: 'Dec 2023',
				startISO: '2023-07',
				endISO: '2023-12',
				location: 'Bashundhara R/A, Dhaka',
				summary:
					'Built the incubator\'s own platform while advising the startups inside it - a fast lesson in shipping against requirements that change weekly.',
				highlights: [
					"Built and maintained the organization's platform supporting startup and event operations.",
					'Collaborated with stakeholders to continuously improve user experience and features.',
					'Assisted partner startups in building MVPs and provided backend architecture guidance.',
					'Delivered features in an agile environment with rapidly evolving requirements.',
				],
				roles: ['fullstack', 'software'],
			},
		],
	},
];

export type Education = {
	institution: string;
	degree: string;
	field: string;
	start: string;
	end: string;
	startISO: string;
	endISO: string;
	location: string;
	courses: string[];
	thesis: { label: string; title: string };
	image?: string;
};

export const EDUCATION: Education[] = [
	{
		institution: 'IIT, University of Dhaka',
		degree: "Master's in Information Technology",
		field: 'Information Technology',
		start: 'Jan 2023',
		end: 'Apr 2026',
		startISO: '2023-01',
		endISO: '2026-04',
		location: 'Dhaka, Bangladesh',
		courses: [
			'Project Management',
			'Machine Learning',
			'Software Requirement Analysis',
			'Software Design Pattern',
			'Software Quality Assurance',
			'Database Management System',
			'Cyber Security',
		],
		thesis: { label: 'Thesis (Project)', title: 'Agentic Email Campaign Management Platform' },
		image: '/media/hero/du-carzon',
	},
	{
		institution: 'North South University',
		degree: 'BSc. in Computer Science & Engineering',
		field: 'Computer Science & Engineering',
		start: 'Jan 2018',
		end: 'Jun 2022',
		startISO: '2018-01',
		endISO: '2022-06',
		location: 'Dhaka, Bangladesh',
		courses: [
			'Machine Learning',
			'Deep Learning & Neural Networks',
			'Internet & Web Technology',
			'Natural Language Processing',
			'Software Engineering',
		],
		thesis: {
			label: 'Thesis (NLP Research)',
			title: 'Bengali to English Word Alignment using Transformer based Multilingual-BERT',
		},
		image: '/media/hero/convocation-2024',
	},
];

/** Flattened, newest-first list of every position - used by the résumé timeline. */
export const POSITIONS = EXPERIENCE.flatMap((company) =>
	company.positions.map((position) => ({ company, position }))
);
