import {service} from './services';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import './process-arc.css';

const washStages = [
  { name: 'Заезд', start: 0 },
  { name: 'Пена', start: 3.875 },
  { name: 'Смыв', start: 6.5 },
  { name: 'Сушка', start: 9.125 },
  { name: 'Полировка', start: 11.375 },
];

// Главная: две карточки закрывают главные возражения П1 «Сосед» и П5 «Практичный» —
// «нет времени ждать» и «поцарапают лак». У каждой своя кнопка.
type Card = { photo: string; title: string; text: string; src?: string; cta?: 'book' | 'prices' };
const washCards: Card[] = [
  { photo: 'keys', src: '/media/wash/card-keys.webp', title: 'Оставьте ключи и занимайтесь делами', text: 'Пока вы дома или по делам, машина в работе. Напишем в мессенджер, когда всё готово. До мойки пара минут пешком.', cta: 'book' },
  { photo: 'mitt', src: '/media/wash/card-mitt.webp', title: 'Моем руками, без щёток', text: 'Пена, мягкая варежка и микрофибра. Подходит для чёрного лака, плёнки и керамики.', cta: 'prices' },
];
const ctaLabel = { book: 'Записаться на время', prices: 'Смотреть цены' };

// Both edges share a centre. A radial divider therefore has the same
// length everywhere, including on narrow screens.
export function ProcessArc({ time, started, onBook }: { time: number; started: boolean; onBook?: () => void }) {
  const stages = service?.timeline ?? washStages;
  const cards: Card[] = service?.cards ?? washCards;
  const act = (cta: 'book' | 'prices') => cta === 'book' ? onBook?.() : document.getElementById('prices')?.scrollIntoView({behavior: 'smooth'});
  const dial = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1000, depth: 100, thickness: 72 });
  useLayoutEffect(() => {
    const el = dial.current!;
    const measure = () => {
      const width = el.clientWidth;
      const depth = el.querySelector('ol')!.clientHeight;
      setSize({ width, depth, thickness: el.clientHeight - depth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const { width, depth, thickness } = size;
  const half = width / 2;
  const radius = (half * half + depth * depth) / (2 * depth);
  const centerY = depth - radius;
  const outer = radius + thickness;
  const middle = radius + thickness / 2;
  const halfAngle = Math.asin(half / middle);
  const point = (r: number, fraction: number) => {
    const angle = (2 * fraction - 1) * halfAngle;
    return { x: half + r * Math.sin(angle), y: centerY + r * Math.cos(angle), angle };
  };
  const stageFraction = (index: number) => {
    const fraction = (index + 0.5) / stages.length;
    const inset = Math.max(0, (380 - width) / 3200);
    if (index === 0) return fraction + inset;
    if (index === stages.length - 1) return fraction - inset;
    return fraction;
  };
  const edgeY = centerY + Math.sqrt(outer * outer - half * half);
  const top = `M0 0 A${radius} ${radius} 0 0 0 ${width} 0`;
  const band = `${top} V${edgeY} A${outer} ${outer} 0 0 1 0 ${edgeY}Z`;
  const active = service?.slug === 'polirovka' ? stages.length - 1 : stages.filter(stage => stage.start <= time).length - 1;
  const geometry = { '--outer-radius': outer + 'px' } as CSSProperties;
  return <section className="process-showcase" style={geometry} aria-label={service?.timelineLabel ?? 'Этапы мойки и уход за кузовом'}>
    <div className="process-dial" ref={dial}>
      <svg className="dial-surface" viewBox={`0 0 ${width} ${depth + thickness}`} aria-hidden="true">
        <defs>
          <linearGradient id="band" x2="0" y2="1">
            <stop stopColor="#36332f"/><stop offset="1" stopColor="#201f1d"/>
          </linearGradient>
        </defs>
        <path d={`${top} V${depth} H0Z`} fill="#171614" />
        <path d={band} fill="url(#band)" stroke="#504b40"/>
        {stages.slice(1).map((stage,i) => {
          const fraction = (i+1)/stages.length;
          const from = point(radius, fraction);
          const to = point(outer, fraction);
          return <line key={stage.name} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#141311" strokeWidth="2"/>;
        })}
        <path d={top} fill="none" stroke="#edc778" strokeWidth="2"/>
        {stages.map((stage,i) => {
          const dot = point(radius, stageFraction(i));
          return <circle key={stage.name} cx={dot.x} cy={dot.y} r={started && active===i ? 4 : 2.5} fill="#edc778"/>;
        })}
      </svg>
      <ol className="dial-labels" aria-label="Пять этапов">
        {stages.map((stage,i) => {
          const label = point(middle, stageFraction(i));
          return <li key={stage.name} aria-current={started && active===i ? 'step' : undefined}
            style={{left: label.x, top: label.y, transform: `translate(-50%, -50%) rotate(${-label.angle}rad)`}}>
            <span className="dial-number">{String(i+1).padStart(2,'0')}</span>
            <span className="dial-caption">{stage.name}</span>
          </li>;
        })}
      </ol>
    </div>
    <div className="detail-cards">
      <h2 className="sr-only">{service?.detailsTitle ?? 'Как проходит мойка'}</h2>
      {cards.map((card, i) => { const cta = card.cta ?? (i === 0 ? 'book' : 'prices'); return <article className="detail-card" key={card.photo}>
        <div className="detail-photo">
          <img src={card.src ?? '/media/details/'+card.photo+'.webp'}
            srcSet={card.src ? `/media/wash/card-${card.photo}-480.webp 480w, /media/wash/card-${card.photo}-800.webp 800w, ${card.src} 1168w` : undefined}
            sizes={card.src ? '(max-width: 540px) 92vw, (max-width: 1100px) calc(46vw - 10px), 37.4vw' : undefined}
            alt="" loading="lazy" decoding="async" width={card.src ? 1168 : 800} height={card.src ? 880 : 391}/>
        </div>
        <div className="detail-copy"><h3>{card.title}</h3><p>{card.text}</p>
          <button className={cta === 'book' ? 'gold detail-cta' : 'outlined detail-cta'} onClick={() => act(cta)}>{ctaLabel[cta]}</button>
        </div>
      </article>; })}
    </div>
  </section>;
}
