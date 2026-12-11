import {defineConfig, type Connect} from 'vite';
import {readFileSync} from 'node:fs';
import {canonicalPaths} from './src/services';

const pages = new Set(canonicalPaths);
const aliases = new Set(['/hero-demo', '/hero-demo-v1', '/hero-demo-3']);

function pageRoutes(preview: boolean): Connect.NextHandleFunction {
  return (req, res, next) => {
    if (!req.url || !['HEAD', 'GET'].includes(req.method ?? '')) return next();
    const [path, query] = req.url.split(/\?(.*)/s);
    const clean = path.replace(/\/$/, '').replace(/\.html$/, '') || '/';
    const target = aliases.has(clean) || clean === '/index' ? '/' : clean;
    if (pages.has(target)) {
      if (target !== path) {
        res.writeHead(301, {Location: target + (query ? '?' + query : '')}).end();
      } else {
        const file = preview && target !== '/' ? target + '.html' : '/index.html';
        req.url = file + (query ? '?' + query : '');
        next();
      }
    } else if (preview && !path.includes('.') && !path.startsWith('/@')) {
      res.writeHead(404, {'Content-Type': 'text/html; charset=utf-8'});
      res.end(req.method === 'HEAD' ? undefined : readFileSync('dist/404.html'));
    } else {
      next();
    }
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [{
    name: 'site-pages',
    configureServer(server) { server.middlewares.use(pageRoutes(false)); },
    configurePreviewServer(server) { server.middlewares.use(pageRoutes(true)); },
  }],
});
