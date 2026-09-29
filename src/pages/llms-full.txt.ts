import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildLlmsFullTxt, TEXT_HEADERS } from '../lib/llms';

export const GET: APIRoute = async () => {
	const projects = await getCollection('projects');
	const posts = await getCollection('blog');

	return new Response(buildLlmsFullTxt(projects, posts, new Date()), { headers: TEXT_HEADERS });
};
