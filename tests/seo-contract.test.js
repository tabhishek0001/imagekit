'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const tools = [
  { slug: 'compress-image', mode: 'compress', title: 'Compress Images Online Free – Reduce Image File Size | Doc Sansar' },
  { slug: 'resize-image', mode: 'resize', title: 'Resize Images Online – Change Image Dimensions Free | Doc Sansar' },
  { slug: 'convert-image', mode: 'convert', title: 'Convert Images Online – JPG, PNG, WebP & AVIF | Doc Sansar' },
  { slug: 'crop-image', mode: 'crop', title: 'Crop Images Online – Square, Portrait & Landscape | Doc Sansar' },
  { slug: 'rotate-flip-image', mode: 'rotate', title: 'Rotate or Flip Images Online – Free Image Editor | Doc Sansar' },
  { slug: 'batch-image-editor', mode: 'batch', title: 'Batch Image Editor Online – Edit Multiple Images at Once | Doc Sansar' }
];
const canonicals = new Set();
const titles = new Set();
for (const tool of tools) {
  const file = path.join(tool.slug, 'index.html');
  assert.ok(fs.existsSync(file), tool.slug + ' page must exist');
  const html = fs.readFileSync(file, 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  const title = html.match(/<title>([^<]+)<\/title>/);
  const description = html.match(/<meta name="description" content="([^"]+)"/);
  const h1 = html.match(/<h1>([^<]+)<\/h1>/);
  assert.ok(canonical && canonical[1].endsWith('/' + tool.slug + '/'), tool.slug + ' canonical must match its URL');
  assert.ok(title && title[1].trim(), tool.slug + ' needs a unique title');
  assert.ok(!titles.has(title[1]), 'Page titles must be unique');
  titles.add(title[1]);
  assert.ok(description && description[1].length >= 100, tool.slug + ' needs a useful meta description');
  assert.ok(h1 && h1[1].trim(), tool.slug + ' needs one clear H1');
  assert.ok(html.includes('data-tool="' + tool.mode + '"'), tool.slug + ' must boot the matching tool mode');
  assert.ok(html.includes('id="file-input"') && html.includes('id="process-btn"'), tool.slug + ' must contain a functional editor');
  assert.ok(html.includes('assets/js/app.js') || html.includes('../assets/js/app.js'), tool.slug + ' must load the shared processing engine');
  assert.ok(html.includes('"@type":"WebApplication"') && html.includes('"@type":"BreadcrumbList"'), tool.slug + ' needs relevant structured data');
  assert.ok(html.includes('id="workspace"'), tool.slug + ' needs a direct working workspace');
  assert.ok(html.includes('data-setting="format"') && html.includes('data-setting="quality"'), tool.slug + ' needs task-configurable output settings');
  assert.ok(html.includes('seo-steps') && html.includes('seo-faq'), tool.slug + ' needs helpful tool-specific content and FAQs');
  assert.ok(!canonicals.has(canonical[1]), 'Canonical URLs must be unique');
  canonicals.add(canonical[1]);
}
const home = fs.readFileSync('index.html', 'utf8');
assert.ok(home.includes('id="tools"'), 'Homepage must expose the tool directory');
assert.ok(home.includes('href="compress-image/"') && home.includes('href="batch-image-editor/"'), 'Homepage must have crawlable links to tool pages');
assert.ok(home.includes('id="workspace"'), 'Homepage must retain the shared batch workspace');
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
assert.equal((sitemap.match(/<url>/g) || []).length, tools.length + 1, 'Sitemap must list homepage and all dedicated tool pages');
console.log('ImageKit dedicated tool SEO and editor contract checks passed.');
