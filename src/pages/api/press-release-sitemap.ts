import type { APIRoute } from 'astro';

export const prerender = false;

const WP_API_BASE = 'https://nextincep.wpenginepowered.com/wp-json/wp/v2';
const SITE_ORIGIN = 'https://inceptivesdigital.com';

interface WpPost {
  slug: string;
  modified_gmt?: string;
}

export const GET: APIRoute = async () => {
  try {
    const urls: string[] = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages && page <= 10) {
      const res = await fetch(
        `${WP_API_BASE}/posts?per_page=100&page=${page}&categories=53&_fields=slug,modified_gmt`
      );
      if (!res.ok) break;
      totalPages = Number(res.headers.get('X-WP-TotalPages') ?? '1');
      const posts = (await res.json()) as WpPost[];

      for (const post of posts) {
        const lastmod = post.modified_gmt ? `<lastmod>${new Date(post.modified_gmt + 'Z').toISOString()}</lastmod>` : '';
        urls.push(`  <url><loc>${SITE_ORIGIN}/press-release/${post.slug}</loc>${lastmod}</url>`);
      }
      page++;
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;

    return new Response(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=86400',
      },
    });
  } catch {
    const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE_ORIGIN}/press-release</loc></url>\n</urlset>`;
    return new Response(fallbackXml, {
      status: 200,
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    });
  }
};
