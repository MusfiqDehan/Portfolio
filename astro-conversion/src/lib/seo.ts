import { SITE, CONTACT, SOCIALS } from '../data/site';
import { EXPERIENCE, EDUCATION } from '../data/experience';
import { ALL_SKILLS } from '../data/skills';

const abs = (path: string) => new URL(path, SITE.url).toString();

/** Stable @id anchors so every graph node can reference the others. */
export const ID = {
	person: `${SITE.url}/#person`,
	website: `${SITE.url}/#website`,
	org: `${SITE.url}/#org`,
};

export function personSchema() {
	return {
		'@type': 'Person',
		'@id': ID.person,
		name: SITE.name,
		alternateName: ['Musfiqur Rahaman', 'Musfiq Dehan', 'Mushfiqur Rahman'],
		givenName: 'Musfiqur',
		familyName: 'Rahaman',
		url: SITE.url,
		image: abs('/media/about/hotel-intercontinental-600x315.jpg'),
		email: `mailto:${CONTACT.email}`,
		telephone: CONTACT.phone,
		jobTitle: 'Senior Full Stack Software Engineer',
		description: SITE.description,
		knowsLanguage: ['en', 'bn'],
		address: {
			'@type': 'PostalAddress',
			addressLocality: CONTACT.locality,
			addressCountry: CONTACT.countryCode,
		},
		worksFor: {
			'@type': 'Organization',
			'@id': ID.org,
			name: EXPERIENCE[0].name,
		},
		alumniOf: EDUCATION.map((e) => ({
			'@type': 'EducationalOrganization',
			name: e.institution,
		})),
		hasOccupation: [
			'Full Stack Software Engineer',
			'Backend Engineer',
			'AI Engineer',
			'DevOps Engineer',
			'Software Engineer',
		].map((name) => ({
			'@type': 'Occupation',
			name,
			occupationLocation: { '@type': 'City', name: CONTACT.locality },
		})),
		knowsAbout: ALL_SKILLS.filter((s) => s.weight >= 3).map((s) => s.name),
		sameAs: SOCIALS.filter((s) => s.icon !== 'mail').map((s) => s.href),
	};
}

export function websiteSchema() {
	return {
		'@type': 'WebSite',
		'@id': ID.website,
		url: SITE.url,
		name: SITE.name,
		description: SITE.description,
		inLanguage: SITE.lang,
		publisher: { '@id': ID.person },
	};
}

export type Crumb = { name: string; url: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: crumbs.map((c, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: c.name,
			item: abs(c.url),
		})),
	};
}

export function articleSchema(o: {
	title: string;
	description: string;
	url: string;
	image: string;
	datePublished: Date;
	dateModified?: Date;
	keywords: string[];
	section: string;
	wordCount?: number;
}) {
	return {
		'@type': 'BlogPosting',
		'@id': `${abs(o.url)}#article`,
		headline: o.title,
		description: o.description,
		url: abs(o.url),
		image: abs(o.image),
		datePublished: o.datePublished.toISOString(),
		dateModified: (o.dateModified ?? o.datePublished).toISOString(),
		author: { '@id': ID.person },
		publisher: { '@id': ID.person },
		mainEntityOfPage: { '@type': 'WebPage', '@id': abs(o.url) },
		keywords: o.keywords.join(', '),
		articleSection: o.section,
		inLanguage: SITE.lang,
		...(o.wordCount ? { wordCount: o.wordCount } : {}),
	};
}

export function projectSchema(o: {
	title: string;
	description: string;
	url: string;
	image: string;
	stack: string[];
	codeRepository?: string;
	dateCreated: string;
	keywords: string[];
}) {
	return {
		'@type': 'SoftwareSourceCode',
		'@id': `${abs(o.url)}#project`,
		name: o.title,
		description: o.description,
		url: abs(o.url),
		image: abs(o.image),
		author: { '@id': ID.person },
		programmingLanguage: o.stack,
		keywords: o.keywords.join(', '),
		dateCreated: o.dateCreated,
		...(o.codeRepository ? { codeRepository: o.codeRepository } : {}),
	};
}

export function collectionSchema(o: {
	name: string;
	description: string;
	url: string;
	items: { name: string; url: string }[];
}) {
	return {
		'@type': 'CollectionPage',
		'@id': `${abs(o.url)}#collection`,
		name: o.name,
		description: o.description,
		url: abs(o.url),
		isPartOf: { '@id': ID.website },
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: o.items.length,
			itemListElement: o.items.map((it, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				name: it.name,
				url: abs(it.url),
			})),
		},
	};
}

export function profilePageSchema(url: string) {
	return {
		'@type': 'ProfilePage',
		'@id': `${abs(url)}#profile`,
		url: abs(url),
		mainEntity: { '@id': ID.person },
		isPartOf: { '@id': ID.website },
	};
}

export function faqSchema(items: { q: string; a: string }[]) {
	return {
		'@type': 'FAQPage',
		mainEntity: items.map((i) => ({
			'@type': 'Question',
			name: i.q,
			acceptedAnswer: { '@type': 'Answer', text: i.a },
		})),
	};
}

/** Wraps any set of nodes into one @graph document. */
export function graph(nodes: object[]) {
	return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes });
}
