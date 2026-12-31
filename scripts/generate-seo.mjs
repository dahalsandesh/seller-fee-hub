import fs from 'fs';
import path from 'path';
import { PLATFORMS } from '../src/data/platforms.js';

const SITE_URL = (process.env.SITE_URL || 'https://fees.dahalsandesh.com.np').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);
const urls = ['/', '/compare', '/about', '/privacy', '/terms', '/contact', ...PLATFORMS.map((p) => `/${p.slug}`)];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
const pubDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(pubDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
console.log(`Generated sitemap.xml (${urls.length} URLs)`);
