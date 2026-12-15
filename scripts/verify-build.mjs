import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist', 'client');
const publicDir = path.join(process.cwd(), 'public');

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

if (!fs.existsSync(distDir)) {
  console.error('ERROR: dist/client not found. Run `npm run build` first.');
  process.exit(1);
}

const htmlFiles = walkHtml(distDir);
let errors = 0;

for (const file of htmlFiles) {
  const rel = path.relative(distDir, file);
  const html = fs.readFileSync(file, 'utf8');
  const issues = [];

  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) issues.push(`Expected 1 <h1>, found ${h1Count}`);

  if (!/<title>[^<]+<\/title>/i.test(html)) issues.push('Missing <title>');
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html)) issues.push('Missing meta description');
  if (!/<link[^>]+rel="canonical"[^>]+href="[^"]+"/i.test(html)) issues.push('Missing canonical link');
  if (!/<script[^>]+type="application\/ld\+json"/i.test(html)) issues.push('Missing JSON-LD schema');

  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  for (const img of imgs) {
    if (!/\balt="/i.test(img)) issues.push(`<img> missing alt: ${img.slice(0, 80)}`);
    if (!(/\bwidth="/i.test(img) && /\bheight="/i.test(img))) {
      issues.push(`<img> missing width/height: ${img.slice(0, 80)}`);
    }
    const srcMatch = img.match(/\bsrc="(\/[^"]+)"/i);
    if (srcMatch) {
      const assetPath = path.join(publicDir, srcMatch[1].slice(1));
      if (!fs.existsSync(assetPath)) {
        issues.push(`Broken local <img> asset (404): ${srcMatch[1]}`);
      }
    }
  }

  if (issues.length > 0) {
    errors += issues.length;
    console.error(`\n[FAIL] ${rel}`);
    for (const i of issues) console.error(`  - ${i}`);
  } else {
    console.log(`[PASS] ${rel} (${imgs.length} imgs verified)`);
  }
}

console.log(`\nVerified ${htmlFiles.length} built HTML pages — ${errors} issue(s) found.`);
process.exit(errors > 0 ? 1 : 0);
