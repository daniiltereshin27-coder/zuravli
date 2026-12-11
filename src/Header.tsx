import {useEffect, useState} from 'react';
import {service, services, servicePath} from './services';
import {ContactIcons} from './ContactIcons';
import {address, hours, mapsUrl} from './DetailingIntro';

/** Пункты меню: мойка (главная) и страницы услуг. Считаются при каждом рендере — страница меняется без перезагрузки. */
const getLinks = () => [
  {href: '/', label: 'Мойка', current: !service},
  ...services.map(item => ({href: servicePath(item.slug), label: item.navLabel ?? item.name, current: item === service})),
];

/**
 * Шапка сайта. На широком экране — всё в одну строку; до 1180px пункты меню
 * уходят в выпадающую панель за кнопкой-бургером, в строке остаются логотип,
 * иконки связи и «Записаться».
 */
export function Header({onBook, onContacts}: {onBook: () => void; onContacts: () => void}) {
  const [open, setOpen] = useState(false);
  const links = getLinks();

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const onNavigate = () => setOpen(false);
    addEventListener('zhuravli:navigate', onNavigate);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onResize = () => { if (innerWidth > 1180) setOpen(false); };
    addEventListener('keydown', onKey);
    addEventListener('resize', onResize);
    return () => { document.documentElement.classList.remove('menu-open'); removeEventListener('zhuravli:navigate', onNavigate); removeEventListener('keydown', onKey); removeEventListener('resize', onResize); };
  }, [open]);

  const book = () => { setOpen(false); onBook(); };

  return <header className={'site-header' + (open ? ' open' : '')}>
    <a className="site-logo" href="/" aria-label="Журавли — на главную">
      <img src="/icons/zhuravli-crane.svg" width="46" height="45" alt=""/>
      <span>ЖУРАВЛИ</span>
    </a>
    <nav className="site-nav" aria-label="Основная навигация">
      {links.map(l => <a key={l.href} className="site-nav-link" href={l.href} aria-current={l.current ? 'page' : undefined}>{l.label}</a>)}
      <button className="site-nav-link" onClick={onContacts}>Контакты</button>
    </nav>
    <div className="site-actions">
      <ContactIcons/>
      <button className="outlined site-book" onClick={onBook}>Записаться</button>
      <button className="burger" aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setOpen(!open)}>
        <span aria-hidden="true"/><span aria-hidden="true"/><span aria-hidden="true"/>
      </button>
    </div>

    <div className="site-menu" id="site-menu" hidden={!open}>
      <nav aria-label="Меню">
        {links.map(l => <a key={l.href} href={l.href} aria-current={l.current ? 'page' : undefined} onClick={() => setOpen(false)}>{l.label}</a>)}
      </nav>
      <div className="site-menu-contacts">
        <p>Красногорск, КП Никольский парк,<br/>{address}</p>
        <p>{hours} · <a href={mapsUrl} target="_blank" rel="noopener noreferrer">На карте</a></p>
        <ContactIcons/>
      </div>
      <button className="gold" onClick={book}>Записаться</button>
    </div>
  </header>;
}
