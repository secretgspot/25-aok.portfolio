import { lastUpdated, projects } from '#lib/projects.js';
import { site } from '#lib/site.js';

export const prerender = true;

export function GET() {
	const lastmod = lastUpdated ? new Date(lastUpdated).toISOString().slice(0, 10) : undefined;
	/**
	 * @param {string} loc
	 * @param {string} priority
	 * @param {string} [extra]
	 */
	const entry = (loc, priority, extra = '') =>
		`\t<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}<priority>${priority}</priority>${extra}</url>`;

	const urls = [
		entry(`${site.url}/`, '1.0'),
		...projects.map((project) =>
			entry(`${site.url}/${project.slug}`, '0.8', `<changefreq>monthly</changefreq>`)
		)
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
}
