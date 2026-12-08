import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

// Load .env files if present
function loadEnv() {
  for (const file of ['.env.local', '.env.production', '.env']) {
    const envPath = resolve(root, file);
    if (existsSync(envPath)) {
      const lines = readFileSync(envPath, 'utf8').split('\n');
      for (const line of lines) {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match) {
          const key = match[1];
          let value = match[2] || '';
          if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
          if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
          if (!process.env[key]) process.env[key] = value.trim();
        }
      }
    }
  }
}

loadEnv();

const BASE = 'https://www.carkinne.com';
const url = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.warn('⚠️ Warning: Missing Supabase credentials for sitemap generation. Skipping dynamic URLs.');
  process.exit(0);
}

try {
  const res = await fetch(`${url}/rest/v1/cars?select=slug,updated_at,brand,category,fuel_type&limit=1000`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }
  });

  if (!res.ok) {
    console.error(`❌ Supabase error: ${res.status} ${res.statusText}`);
    process.exit(1);
  }

  const cars = await res.json();

  let posts = [];
  try {
    const pres = await fetch(`${url}/rest/v1/blog_posts?select=slug,created_at&is_published=eq.true&limit=200`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }
    });
    if (pres.ok) posts = await pres.json();
  } catch { posts = []; }
  const sitemapPath = resolve(root, 'public/sitemap.xml');
  
  const staticUrls = [
    { loc: '/', priority: '1.0', changefreq: 'daily' },
    { loc: '/cars', priority: '0.9', changefreq: 'daily' },
    { loc: '/electric-cars', priority: '0.8', changefreq: 'weekly' },
    { loc: '/emi-calculator', priority: '0.8', changefreq: 'monthly' },
    { loc: '/showrooms', priority: '0.8', changefreq: 'weekly' },
    { loc: '/blog', priority: '0.7', changefreq: 'daily' },
    { loc: '/offers', priority: '0.7', changefreq: 'weekly' },
    { loc: '/ev-charging', priority: '0.7', changefreq: 'weekly' },
    { loc: '/budget-finder', priority: '0.6', changefreq: 'monthly' },
    { loc: '/about', priority: '0.5', changefreq: 'monthly' },
    { loc: '/editorial-policy', priority: '0.5', changefreq: 'monthly' },
    { loc: '/advertise', priority: '0.5', changefreq: 'monthly' },
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  const slugify = (s) =>
    String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  // Programmatic collection URLs: brand, budget band, body type, fuel type
  const collectionUrls = new Set();
  for (const c of cars) {
    if (c.brand) collectionUrls.add(`/brand/${slugify(c.brand)}`);
    if (c.fuel_type) collectionUrls.add(`/fuel/${slugify(c.fuel_type)}`);
    if (c.category) collectionUrls.add(`/body/${slugify(c.category)}`);
  }
  for (const slug of [
    'under-20-lakh', '20-30-lakh', '30-50-lakh',
    '50-75-lakh', '75-lakh-1-crore', 'above-1-crore',
  ]) {
    collectionUrls.add(`/budget/${slug}`);
  }

  for (const cu of collectionUrls) {
    xml += `  <url>\n    <loc>${BASE}${cu}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
  }

  for (const s of staticUrls) {
    xml += `  <url>\n    <loc>${BASE}${s.loc}</loc>\n    <priority>${s.priority}</priority>\n    <changefreq>${s.changefreq}</changefreq>\n  </url>\n`;
  }

  for (const c of cars) {
    if (!c.slug) continue;
    const lastmod = (c.updated_at || new Date().toISOString()).slice(0, 10);
    xml += `  <url>\n    <loc>${BASE}/cars/${c.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>0.7</priority>\n    <changefreq>weekly</changefreq>\n  </url>\n`;
  }

  // Blog posts
  for (const p of posts) {
    if (!p.slug) continue;
    xml += `  <url>\n    <loc>${BASE}/blog/${p.slug}</loc>\n    <lastmod>${(p.created_at || new Date().toISOString()).slice(0, 10)}</lastmod>\n    <priority>0.6</priority>\n    <changefreq>monthly</changefreq>\n  </url>\n`;
  }

  xml += '</urlset>\n';

  writeFileSync(sitemapPath, xml, 'utf-8');
  console.log(`✅ Sitemap successfully generated with ${staticUrls.length} static URLs + ${cars.length} car URLs + ${posts.length} blog URLs (${staticUrls.length + cars.length + posts.length} total).`);
} catch (err) {
  console.error('❌ Sitemap generation failed:', err);
  process.exit(1);
}
