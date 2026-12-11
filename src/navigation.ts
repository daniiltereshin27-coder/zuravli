import {flushSync} from 'react-dom';
import {contactsPath, isSitePage, mediaFor, setPage} from './services';

/**
 * Переходы между страницами сайта без перезагрузки документа.
 * Шапка и музыка остаются на месте, контент сменяется плавно (View Transitions API),
 * в браузерах без него — мягким проявлением.
 */
type Render = (path: string) => void;

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
type ViewTransitionDocument = Document & {startViewTransition?: (update: () => Promise<void> | void) => {finished: Promise<void>}};

/** Подгружает постер первого экрана заранее, чтобы новая страница появилась уже с картинкой. */
const posters = new Map<string, Promise<void>>();
function preloadPoster(path: string) {
  const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
  const still = path.replace(/\/$/, '') === contactsPath || reducedMotion() || connection?.saveData;
  const poster = still ? (matchMedia('(max-width:760px)').matches ? 'mobile' : 'finish') : 'entry';
  const src = mediaFor(path) + '/' + poster + '.webp';
  if (!posters.has(src)) {
    const img = new Image();
    img.fetchPriority = 'high';
    img.src = src;
    posters.set(src, img.decode().catch(() => {}));
  }
  return posters.get(src)!;
}
const within = (promise: Promise<void>, ms: number) => Promise.race([promise, new Promise<void>(r => setTimeout(r, ms))]);

export function startNavigation(render: Render) {
  let busy = false;

  async function go(url: URL, push: boolean) {
    if (busy) return;
    busy = true;
    try {
      await within(preloadPoster(url.pathname), 450);
      const update = () => {
        if (push) history.pushState(null, '', url);
        setPage(url.pathname);
        dispatchEvent(new Event('zhuravli:navigate'));
        flushSync(() => render(url.pathname));
        const target = url.hash ? document.querySelector(url.hash) : null;
        if (target) target.scrollIntoView();
        else scrollTo({top: 0, left: 0, behavior: 'instant'});
      };
      const doc = document as ViewTransitionDocument;
      if (doc.startViewTransition && !reducedMotion()) {
        await doc.startViewTransition(update).finished.catch(() => {});
      } else {
        update();
        if (!reducedMotion()) {
          const root = document.documentElement;
          root.classList.remove('page-swap');
          void root.offsetWidth;
          root.classList.add('page-swap');
          setTimeout(() => root.classList.remove('page-swap'), 700);
        }
      }
    } finally {
      busy = false;
    }
  }

  function linkFrom(event: Event) {
    const a = (event.target as Element | null)?.closest?.('a');
    if (!a || !a.href || a.target || a.hasAttribute('download')) return null;
    const url = new URL(a.href);
    if (url.origin !== location.origin || !isSitePage(url.pathname)) return null;
    return url;
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = linkFrom(event);
    if (!url) return;
    event.preventDefault();
    const samePage = url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '');
    if (samePage) {
      if (url.hash) document.querySelector(url.hash)?.scrollIntoView({behavior: 'smooth'});
      else scrollTo({top: 0, behavior: 'smooth'});
      dispatchEvent(new Event('zhuravli:navigate'));
      return;
    }
    void go(url, true);
  });
  // Наведение или касание ссылки — сразу начинаем грузить постер следующей страницы.
  const warm = (event: Event) => { const url = linkFrom(event); if (url) void preloadPoster(url.pathname); };
  document.addEventListener('pointerover', warm, {passive: true});
  document.addEventListener('touchstart', warm, {passive: true});
  addEventListener('popstate', () => void go(new URL(location.href), false));
}

