/* Writes each page's title and link-preview tags from config.js (siteUrl, siteName, pages).
   Search engines and social sites need these in the HTML itself, not added by JavaScript.
   Run it after changing any of those settings:  node sync-pages.js   (no need to upload this file) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'config.js'), 'utf8'), box);
const { siteUrl, siteName, pages } = box.window.SITE_CONFIG;
if (!/^https?:\/\/[^\s"<>]+$/.test(siteUrl)) { console.error('siteUrl in config.js must be a full address, such as https://example.com/'); process.exit(1); }
const base = siteUrl.replace(/\/*$/, '/');
const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const block = /<!-- config:start[\s\S]*?config:end -->/;
for (const [name, p] of Object.entries(pages)) {
  const file = path.join(__dirname, p.file);
  if (!fs.existsSync(file)) { console.error(name + ': ' + p.file + ' not found, skipped'); process.exitCode = 1; continue; }
  const html = fs.readFileSync(file, 'utf8');
  if (!block.test(html)) { console.error(p.file + ': config markers not found, skipped'); process.exitCode = 1; continue; }
  const home = name === 'home', meta = (kind, key, value) => `<meta ${kind}="${key}" content="${esc(value)}">`;
  const tags = ['<!-- config:start (written by sync-pages.js from config.js, do not edit here) -->',
    `<title>${esc(home ? p.title : p.title + ' · ' + siteName)}</title>`,
    meta('property', 'og:site_name', siteName), meta('property', 'og:title', p.title), meta('property', 'og:description', p.shareText),
    meta('property', 'og:url', base + (home ? '' : p.file)), meta('property', 'og:image', base + p.image),
    meta('name', 'twitter:title', p.title), meta('name', 'twitter:description', p.shareText), meta('name', 'twitter:image', base + p.image),
    '<!-- config:end -->'].join('\n');
  fs.writeFileSync(file, html.replace(block, () => tags));
  console.log('updated ' + p.file);
}
