import {build} from 'vite';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Compile the same React components for Node. Only static files are shipped.
const temp = await mkdtemp(resolve('node_modules/.zhuravli-render-'));
const out = resolve('dist');
const indexable = !process.argv.includes('--preview');
try {
  await build({configFile: false, publicDir: 'public', logLevel: 'warn', build: {
    ssr: 'src/render-page.tsx', outDir: temp, copyPublicDir: false, rollupOptions: {output: {entryFileNames: 'render.mjs'}},
  }});
  const {renderPage, canonicalPaths, siteOrigin} = await import(pathToFileURL(join(temp, 'render.mjs')).href);
  const template = await readFile(join(out, 'index.html'), 'utf8');
  for (const path of canonicalPaths) {
    const {head, body} = renderPage(path, indexable);
    const file = join(out, path === '/' ? 'index.html' : path.slice(1) + '.html');
    const html = template.replace(/<!--page-head-->[\s\S]*?<!--end-page-head-->/, () => head)
      .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
      .replace('<html lang="ru">', '<html lang="ru" class="arc-page' + (path === '/' ? ' home-page' : '') + '">');
    await mkdir(dirname(file), {recursive: true});
    await writeFile(file, html);
  }
  const sitemap = canonicalPaths.map(path => '  <url><loc>' + siteOrigin + path + '</loc></url>').join('\n');
  if (indexable) await writeFile(join(out, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemap + '\n</urlset>\n');
  await writeFile(join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (indexable ? '\nSitemap: ' + siteOrigin + '/sitemap.xml\n' : ''));
  // Static Apache hosting: route only real pages; leave missing resources to HTTP 404.
  const paths = canonicalPaths.filter(path => path !== '/').map(path => path.slice(1)).join('|');
  const hostPattern = new URL(siteOrigin).hostname.replaceAll('.', '\\.');
  const canonicalHostRules = indexable ? [
    `RewriteCond %{HTTP_HOST} ^www\\.${hostPattern}(:[0-9]+)?$ [NC]`,
    `RewriteRule ^ ${siteOrigin}%{REQUEST_URI} [R=301,L,NE]`,
    `RewriteCond %{HTTP_HOST} ^${hostPattern}(:[0-9]+)?$ [NC]`,
    'RewriteCond %{HTTPS} !=on',
    'RewriteCond %{HTTP:X-Forwarded-Proto} !^https$ [NC]',
    `RewriteRule ^ ${siteOrigin}%{REQUEST_URI} [R=301,L,NE]`,
  ] : [];
  const apache = [
    'Options -Indexes -MultiViews', 'DirectoryIndex index.html', 'ErrorDocument 404 /404.html', 'RewriteEngine On',
    ...canonicalHostRules,
    'RewriteRule ^hero-demo(?:-v1|-3)?/?$ / [R=301,L]',
    'RewriteCond %{THE_REQUEST} "\\s/+index\\.html[?\\s]"', 'RewriteRule ^index\\.html$ / [R=301,L]',
    'RewriteCond %{THE_REQUEST} "\\s/+[^? ]+\\.html[?\\s]"', `RewriteRule ^(${paths})\\.html$ /$1 [R=301,L]`,
    `RewriteRule ^(${paths})/$ /$1 [R=301,L]`, `RewriteRule ^(${paths})$ $1.html [END]`,
    'RewriteRule ^uslugi/?$ - [R=404,L]',
  ];
  await writeFile(join(out, '.htaccess'), apache.join('\n') + '\n');
  console.log('HTML pages: ' + canonicalPaths.length + (indexable ? ' (production)' : ' (noindex preview)'));
} finally {
  await rm(temp, {recursive: true, force: true});
}
