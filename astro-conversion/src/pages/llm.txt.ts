import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildLlmsTxt, TEXT_HEADERS } from '../lib/llms';

/**
 * Singular alias for /llms.txt.
 *
 * The llmstxt.org convention is the plural `llms.txt`, which is what agents
 * actually request — but the singular gets typed and guessed often enough that
 * serving the same document at both is cheaper than a 404.
 */
export const GET: APIRoute = async () => {
	const projects = await getCollection('projects');
	const posts = await getCollection('blog');

	return new Response(buildLlmsTxt(projects, posts, new Date()), { headers: TEXT_HEADERS });
};
