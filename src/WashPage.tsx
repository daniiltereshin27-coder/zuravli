import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {crossCards, type PageContent, type Price} from './content';
import {address, hours, mapsUrl} from './DetailingIntro';
import {AnimatedNumber, reduceMotion, useReveal} from './motion';
import {Compare} from './ui/compare';
import {ContactIcons} from './ContactIcons';
import {IconCheck, IconHomeHeart, IconMinus} from '@tabler/icons-react';
import './wash-page.css';

const reviewsUrl = 'https://yandex.ru/maps/org/zhuravli/1170423485/reviews/';
const priceFor = (p: Price, c: number) => Array.isArray(p) ? p[c] : p;
const scrollToPrices = () => document.getElementById('prices')?.scrollIntoView({behavior: 'smooth'});

const delay = (i: number) => ({'--i': i} as CSSProperties);

function Head({title, lead, id, row, aside}: {title: React.ReactNode; lead?: string; id: string; row?: boolean; aside?: React.ReactNode}) {
  return <div className={'section-head reveal' + (row ? ' row' : '')}>
    <div>
      <h2 id={id}>{title}</h2>
      {lead && !row && <p className="section-lead">{lead}</p>}
    </div>
    {row && (aside ?? (lead && <p className="section-lead">{lead}</p>))}
  </div>;
}

/** Сравнение «до / после» на компоненте Compare (Aceternity): наведение / палец / стрелки, автопрокрутка. */
function BeforeAfter({c}: {c: PageContent['compare']}) {
  return <div className="compare reveal">
    <Compare firstImage={c.before} secondImage={c.after} firstAlt={c.beforeAlt} secondAlt={c.afterAlt}
      className="compare-ace" slideMode="hover" autoplay={!reduceMotion()} autoplayDuration={4000}>
      <span className="compare-label before">До</span>
      <span className="compare-label after">После</span>
    </Compare>
  </div>;
}

/** Шаги приёмки: золотая линия заполняется по мере прокрутки. */
function Handover({onBook, h}: {onBook: () => void; h: PageContent['handover']}) {
  const list = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = list.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (innerHeight * .72 - r.top) / r.height;
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, {passive: true});
    addEventListener('resize', onScroll);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return <section className="wash-section handover" aria-labelledby="handover-title">
    <div className="handover-photo reveal"><img src="/media/wash/keys.webp" alt="" loading="lazy"/></div>
    <div className="handover-copy">
      <div className="reveal">
        <h2 id="handover-title">{h.title}</h2>
      </div>
      <ol className="handover-steps" ref={list} style={{'--progress': progress} as CSSProperties}>
        {h.steps.map((step, i) => <li key={step.title} className={progress * h.steps.length > i + .15 ? 'done' : ''}>
          <span className="step-number">{i + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div>
        </li>)}
      </ol>
      <button className="gold reveal" onClick={onBook}>Записаться на время</button>
    </div>
  </section>;
}

export function WashPage({onBook, page}: {onBook: () => void; page: PageContent}) {
  const {prices: p} = page;
  const root = useRef<HTMLDivElement>(null);
  const [carClass, setCarClass] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [bar, setBar] = useState(false);
  useReveal(root);

  // Мобильная панель записи: появляется после первого экрана и прячется у финальной формы.
  useEffect(() => {
    const cta = document.getElementById('cta-title')!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const ctaVisible = cta.getBoundingClientRect().top < innerHeight;
      setBar(scrollY > innerHeight * .9 && !ctaVisible);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, {passive: true});
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  return <div className="wash-page" ref={root}>
    <section className="wash-facts" aria-label="Коротко об услуге">
      {page.fact.map((f, i) => <div key={f.label} className="reveal" style={delay(i)}>
        <i className="fact-icon" aria-hidden="true"><f.icon stroke={1.6}/></i>
        <strong>{f.prefix && f.prefix + ' '}<AnimatedNumber value={f.value} from={0}/>{f.suffix && ' ' + f.suffix}</strong><span>{f.label}</span>
      </div>)}
      <a className="reveal fact-link" style={delay(2)} href={reviewsUrl} target="_blank" rel="noopener noreferrer" aria-label="Рейтинг 5,0 — 610 оценок в Яндекс Картах, открыть отзывы">
        <i className="fact-icon yandex" aria-hidden="true"><img src="/icons/yandex.png" alt="" width="46" height="46"/></i>
        <strong><AnimatedNumber value={5} from={0}/>,0 ★</strong><span className="fact-more">610 оценок в Яндекс Картах</span>
      </a>
      <div className="reveal" style={delay(3)}><i className="fact-icon" aria-hidden="true"><IconHomeHeart stroke={1.6}/></i><strong>Рядом с домом</strong><span>оставьте машину и заберите позже</span></div>
    </section>

    <section className="wash-section compare-section" aria-labelledby="compare-title">
      <div className="compare-copy reveal">
        <h2 id="compare-title">{page.compare.title}</h2>
        <p className="section-lead">{page.compare.lead}</p>
        <ul className="compare-points">
          {page.compare.points.map(pt => <li key={pt.title}><i aria-hidden="true"><pt.icon stroke={1.6}/></i><strong>{pt.title}</strong><span>{pt.text}</span></li>)}
        </ul>
        <div className="compare-actions">
          <button className="gold" onClick={onBook}>{page.compare.cta}</button>
          <button className="outlined" onClick={scrollToPrices}>Смотреть цены</button>
        </div>
      </div>
      <BeforeAfter c={page.compare}/>
    </section>

    <section className="wash-section alt" id="prices" aria-labelledby="prices-title">
      <Head id="prices-title" title={p.title} row
        aside={<div className="class-tabs reveal" role="tablist" aria-label={p.tabsLabel}>
          {p.classes.map((name, i) => <button key={name} role="tab" aria-selected={carClass === i} onClick={() => setCarClass(i)}>{name}</button>)}
          <span className="tab-glider" style={{'--tab': carClass, '--tab-col': carClass % 2, '--tab-row': Math.floor(carClass / 2)} as CSSProperties} aria-hidden="true"/>
        </div>}/>
      <div className={'package-grid cols-' + p.packages.length} style={{'--cols': p.packages.length} as CSSProperties}>
        {p.packages.map((item, i) => <article key={item.name} className={'package-card reveal' + (item.featured ? ' featured' : '')} style={delay(i)}>
          {item.featured && <span className="price-badge">Чаще всего выбирают</span>}
          <div className="package-head">
            <div><h3>{item.name}</h3><p>{item.lead}</p></div>
            <span className="price-time">{item.time}</span>
          </div>
          <strong className="price-value"><small>от</small> <AnimatedNumber value={item.values[carClass]} from={item.values[0]}/> ₽</strong>
          <ul className="package-features">
            {p.features.map(f => {
              const on = f.in.includes(i);
              return <li key={f.name} className={on ? 'on' : 'off'}>
                {on ? <IconCheck aria-label="входит" stroke={2.2}/> : <IconMinus aria-label="не входит" stroke={1.6}/>}{f.name}
              </li>;
            })}
          </ul>
          <button className={item.featured ? 'gold' : 'outlined'} onClick={onBook}>Записаться</button>
        </article>)}
      </div>

      <div className="extras reveal">
        <div className="extras-head">
          <h3>Дополнительные услуги</h3>
          <p>{p.extrasNote} Цены для «{p.classes[carClass]}».</p>
        </div>
        <div className="extras-grid">
          {p.extras.map(g => <div key={g.group} className="extras-group">
            <h4><i aria-hidden="true"><g.icon stroke={1.6}/></i>{g.group}</h4>
            <ul>
              {g.items.map(x => <li key={x.name}>
                <span>{x.name}</span>
                <b>{x.from && <small>от </small>}<AnimatedNumber value={priceFor(x.price, carClass)} from={priceFor(x.price, 0)}/> ₽</b>
              </li>)}
            </ul>
          </div>)}
        </div>
      </div>

      <div className="price-help reveal">
        <p><strong>Не знаете, что выбрать?</strong> {p.help}</p>
        <button className="gold" onClick={onBook}>{p.helpCta}</button>
      </div>
    </section>

    <Handover onBook={onBook} h={page.handover}/>

    <section className="wash-section alt" aria-labelledby="care-title">
      <Head id="care-title" title={page.care.title} lead={page.care.lead}/>
      <div className="care-grid">
        {page.care.items.map((item, i) => <article key={item.photo} className="care-card reveal" style={delay(i)}>
          <div className="care-photo"><img src={page.care.dir + item.photo + '.webp'} alt="" loading="lazy" width="800" height="450"/></div>
          <div className="care-copy"><span className="care-number">{String(i + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.text}</p></div>
        </article>)}
      </div>
    </section>

    <section className="wash-section" aria-labelledby="detailing-title">
      <Head id="detailing-title" title={page.cross.title} row lead={page.cross.lead}/>
      <div className="detailing-grid">
        {crossCards.filter(c => c.key !== page.key).map((item, i) =>
          <a key={item.key} className={'detailing-card reveal' + (i === 0 ? ' big' : '') + (i === 3 ? ' wide' : '')} style={delay(i)} href={item.href}>
            <img src={item.photo} alt="" loading="lazy"/>
            <span className="detailing-copy">
              <span className="detailing-icon" aria-hidden="true"><item.icon stroke={1.75}/></span>
              <span className="detailing-tag">{item.tag}</span>
              <strong>{item.title}</strong>
              {i === 0 && item.text && <span className="detailing-text">{item.text}</span>}
              <span className="detailing-more">Подробнее</span>
            </span>
          </a>)}
      </div>
    </section>

    {page.membership && <section className="wash-section membership" aria-labelledby="membership-title">
      <img className="membership-bg" src="/media/wash/clean-car.webp" alt="" loading="lazy"/>
      <div className="membership-copy reveal">
        <h2 id="membership-title">Абонемент: пятая мойка в подарок</h2>
        <p className="section-lead">Для жителей посёлка и компаний: запись в приоритете и безналичный расчёт.</p>
        <div className="membership-ticks" aria-label="Пять моек: четыре оплаченных, пятая в подарок">
          {[1, 2, 3, 4, 5].map(n => <span key={n} className={n === 5 ? 'gift' : ''} style={delay(n)}>{n === 5 ? '★' : n}</span>)}
        </div>
        <button className="gold" onClick={onBook}>Оформить абонемент</button>
      </div>
    </section>}

    <section className="wash-section alt" aria-labelledby="reviews-title">
      <Head id="reviews-title" title="Нам доверяют соседи" row
        aside={<a className="rating-pill reveal" href={reviewsUrl} target="_blank" rel="noopener noreferrer">
          <strong>5,0</strong><span className="stars" aria-hidden="true">★★★★★</span><span>610 оценок в Яндекс Картах</span>
        </a>}/>
      <div className="review-grid">
        {page.reviews.map((r, i) => <figure key={r.name} className="review-card reveal" style={delay(i)}>
          <blockquote>{r.text}</blockquote>
          <figcaption><span><strong>{r.name}</strong><small>Яндекс Карты, {r.date}</small></span></figcaption>
        </figure>)}
      </div>
    </section>

    <section className="wash-section faq-section" aria-labelledby="faq-title">
      <Head id="faq-title" title="Частые вопросы" lead="Не нашли ответ? Напишите нам в мессенджер."/>
      <div className="faq-list reveal">
        {page.faq.map((item, i) => {
          const open = openFaq === i;
          return <div key={item.q} className={'faq-item' + (open ? ' open' : '')}>
            <h3><button aria-expanded={open} aria-controls={'faq-' + i} onClick={() => setOpenFaq(open ? -1 : i)}>{item.q}<span aria-hidden="true">+</span></button></h3>
            <div className="faq-answer" id={'faq-' + i} inert={!open}><div><p>{item.a}</p></div></div>
          </div>;
        })}
      </div>
    </section>

    <section className="wash-section final-cta" aria-labelledby="cta-title">
      <div className="cta-copy reveal">
        <h2 id="cta-title">{page.cta.title}</h2>
        <p className="section-lead">{page.cta.lead}</p>
        <button className="gold" onClick={onBook}>{page.cta.button}</button>
      </div>
      <dl className="cta-contacts reveal" style={delay(1)}>
        <div><dt>Адрес</dt><dd>Красногорск, КП Никольский парк,<br/>{address}</dd></div>
        <div><dt>Режим работы</dt><dd>{hours}</dd></div>
        <div><dt>Как добраться</dt><dd><a href={mapsUrl} target="_blank" rel="noopener noreferrer">Открыть в Яндекс Картах</a></dd></div>
      </dl>
    </section>

    <footer className="wash-footer">
      <span><img src="/icons/zhuravli-crane.svg" width="28" height="27" alt=""/> ЖУРАВЛИ</span>
      <span>Мойка и детейлинг в Красногорске</span>
      <a className="made-by" href="https://allerhand.ru" target="_blank" rel="noopener">Сделано в Allerhand</a>
    </footer>

    <div className={'mobile-bar' + (bar ? ' show' : '')} aria-hidden={!bar}>
      <span className="mobile-bar-label">Связаться<br/>с нами</span>
      <ContactIcons tabIndex={bar ? 0 : -1}/>
    </div>
  </div>;
}
