// Prerender: after `vite build`, render every sitemap URL to static HTML
// using a local headless Chromium, so crawlers get full content instantly.
// Output: dist/<path>/index.html (or dist/index.html for /).
// Vercel's SPA rewrite still serves index.html for anything not prerendered,
// so dynamic/client-only routes keep working.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dist = join(root, 'dist');

// 1. Collect URLs from the generated sitemap
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf-8');
const locs = [...sitemap.matchAll(/<loc>https:\/\/www\.carkinne\.com([^<]*)<\/loc>/g)].map(m => m[1]);
console.log(`Prerendering ${locs.length} routes from sitemap…`);

// 2. Serve dist/ statically in-process
const server = (await import('node:http')).createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  let file = join(dist, p);
  if (!existsSync(file)) file = join(dist, 'index.html'); // SPA fallback
  try {
    const data = readFileSync(file);
    const ext = file.endsWith('.html') ? 'text/html' : file.endsWith('.js') ? 'text/javascript' : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': ext });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise(r => server.listen(4174, r));

// 3. Render each route
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
let ok = 0, fail = [];
for (const loc of locs) {
  try {
    await page.goto(`http://localhost:4174${loc === '/' ? '' : loc}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    // Give Helmet + Supabase data a beat; wait for non-empty root.
    // (Not networkidle0: Leaflet/OpenStreetMap tiles keep the network busy and
    // make every car-page render time out when the tile server is slow.)
    await page.waitForFunction(() => document.getElementById('root')?.children.length > 0, { timeout: 30000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 500));
    const html = await page.content();
    // write to dist/<path>/index.html
    let outPath = loc === '/' ? join(dist, 'index.html') : join(dist, loc, 'index.html');
    mkdirSync(dirname(outPath), { recursive: true });
    // strip the dev/absolute base? content already fine.
    writeFileSync(outPath, html, 'utf-8');
    ok++;
    if (ok % 25 === 0) console.log(`  ${ok}/${locs.length}…`);
  } catch (e) {
    fail.push(loc);
    console.error('FAIL', loc, String(e).slice(0, 80));
  }
}
await browser.close();
server.close();
console.log(`Prerendered ${ok}/${locs.length}. Failures: ${fail.length}`);
if (fail.length) console.log(fail.join('\n'));