import {renderToStaticMarkup, renderToString} from 'react-dom/server';
import {App} from './App';
import {setPage, canonicalPaths} from './services';
import {siteOrigin} from './business';
import {pageMetadata} from './seo';

export {canonicalPaths, siteOrigin};

export function renderPage(path: string, indexable: boolean) {
  setPage(path);
  const meta = pageMetadata();
  const head = renderToStaticMarkup(<>
    <title>{meta.title}</title>
    <meta name="description" content={meta.description}/>
    <meta name="robots" content={indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow'}/>
    <link rel="canonical" href={meta.url}/>
    {Object.entries(meta.og).map(([key, value]) => <meta key={key} property={key} content={value}/>)}
    <script id="ld-json" type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(meta.graph).replace(/</g, '\\u003c')}}/>
  </>);
  return {head, body: renderToString(<App/>)};
}
