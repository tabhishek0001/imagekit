'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const tools = [
  'compress-image',
  'resize-image',
  'convert-image',
  'crop-image',
  'rotate-flip-image',
  'batch-image-editor'
];
const canonicals = new Set();

for (const slug of tools) {
  const file = path.join(slug, 'index.html');
  assert.ok(fs.existsSync(file), slug + ' page must exist');
  const html = fs.readFileSync(file, 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  const title = html.match(/<title>([^<]+)<\/title>/);
  const description = html.match(/<meta name="description" content="([^"]+)"/);
  const h1 = html.match(/<h1>([^<]+)<\/h1>/);
  assert.ok(canonical, slug + ' must have a canonical URL');
  assert.ok(title && title[1].trim(), slug + ' must have a unique title');
  assert.ok(description && description[1].trim(), slug + ' must have a meta description');
  assert.ok(h1 && h1[1].trim(), slug + ' must have one clear H1');
  assert.ok(html.includes('"@type":"WebApplication"'), slug + ' must describe the tool as a web application');
  assert.ok(html.includes('"@type":"BreadcrumbList"'), slug + ' must have breadcrumb structured data');
  assert.ok(html.includes('"@type":"FAQPage"'), slug + ' must have FAQ structured data');
  assert.ok(html.includes('../index.html#workspace'), slug + ' must link directly to the working tool');
  assert.ok(html.includes('seo-related-link'), slug + ' must link to related tools');
  assert.ok(!canonicals.has(canonical[1]), 'Canonical URLs must be unique');
  canonicals.add(canonical[1]);
}

const home = fs.readFileSync('index.html', 'utf8');
assert.ok(home.indexOf('id="workspace"') < home.indexOf('class="feature-card"'), 'Homepage workspace must appear before feature descriptions');
assert.ok(home.includes('rel="canonical"'), 'Homepage must have a canonical URL');
assert.ok(home.includes('compress-image/'), 'Homepage must link to the SEO tool directory');
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
assert.equal((sitemap.match(/<url>/g) || []).length, tools.length + 1, 'Sitemap must list homepage and every tool page');
assert.equal((sitemap.match(/<loc>/g) || []).length, tools.length + 1, 'Sitemap URL count must match the page count');

console.log('ImageKit SEO contract checks passed.');
