/* Writes the link-preview tags into each page, using siteUrl and previews from config.js.
   Social sites don't run JavaScript, so these addresses have to be in the HTML itself.
   Run it after changing either setting:  node sync-previews.js   (no need to upload this file) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'config.js'), 'utf8'), box);
const { siteUrl, previews } = box.window.SITE_CONFIG;
if (!/^https?:\/\/[^\s"<>]+$/.test(siteUrl)) { console.error('siteUrl in config.js must be a full address, such as https://example.com/'); process.exit(1); }
const base = siteUrl.replace(/\/*$/, '/');
const block = /<!-- preview:start[\s\S]*?preview:end -->/;
for (const [page, image] of Object.entries(previews)) {
  const file = path.join(__dirname, page), html = fs.readFileSync(file, 'utf8');
  if (!block.test(html)) { console.error(page + ': preview markers not found, skipped'); process.exitCode = 1; continue; }
  const url = base + (page === 'index.html' ? '' : page), img = base + image;
  const tags = ['<!-- preview:start (written by sync-previews.js from config.js) -->', `<meta property="og:url" content="${url}">`, `<meta property="og:image" content="${img}">`, `<meta name="twitter:image" content="${img}">`, '<!-- preview:end -->'].join('\n');
  fs.writeFileSync(file, html.replace(block, () => tags));
  console.log(page + ' -> ' + img);
}
