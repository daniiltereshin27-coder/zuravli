import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {services, servicePath} from './services';
import {address, mapsUrl} from './DetailingIntro';
import {AnimatedNumber, reduceMotion, useReveal} from './motion';
import {Compare} from './ui/compare';
import {IconArmchair, IconCar, IconCheck, IconClockHour4, IconMinus, IconHomeHeart, IconShieldCheck, IconSnowflake, IconSparkles, IconWallet, IconWheel, IconWind} from '@tabler/icons-react';
import './wash-page.css';

const reviewsUrl = 'https://yandex.ru/maps/org/zhuravli/1170423485/reviews/';

// Демо-прайс: заменить на подтверждённые цены. В Яндекс Картах сейчас указано «мойка кузова 650–1000 ₽».
// Цены по классам: [седан, кроссовер, внедорожник, минивэн]. Одно число — одинаково для всех классов.
const classes = ['Седан', 'Кроссовер', 'Внедорожник', 'Минивэн'] as const;
type Price = number | number[];
const priceFor = (p: Price, c: number) => Array.isArray(p) ? p[c] : p;

// Что входит в пакеты: строка таблицы сравнения → с какого пакета (индекс) она включена.
const packageFeatures: {name: string; from: number}[] = [
  {name: 'Активная пена и смыв под давлением', from: 0},
  {name: 'Сушка мягкой микрофиброй', from: 0},
  {name: 'Ручная мойка: две варежки, два ведра', from: 1},
  {name: 'Мойка ковриков', from: 1},
  {name: 'Пылесос салона и багажника', from: 2},
  {name: 'Пластик и стёкла изнутри', from: 2},
  {name: 'Чернение шин', from: 2},
  {name: 'Удаление битума и насекомых', from: 3},
  {name: 'Мойка дисков с очистителем', from: 3},
  {name: 'Защитный воск', from: 3},
];
const packages: {name: string; lead: string; time: string; values: number[]; featured?: boolean}[] = [
  {name: 'Бесконтактная', lead: 'Быстро освежить после дождя', time: '~20 мин', values: [500, 600, 700, 800]},
  {name: 'Двухфазная', lead: 'Пыль и дорожная грязь', time: '~30 мин', values: [650, 750, 850, 1000]},
  {name: 'Комплексная', lead: 'Кузов и салон за один визит', time: '~1,5 ч', values: [1300, 1500, 1700, 1900], featured: true},
  {name: 'Трёхфазная', lead: 'Зима, реагенты, битум', time: '~2 ч', values: [1900, 2200, 2500, 2800]},
];
const extras: {group: string; icon: typeof IconCar; items: {name: string; price: Price; from?: boolean}[]}[] = [
  {group: 'Кузов', icon: IconCar, items: [
    {name: 'Удаление насекомых', price: 300},
    {name: 'Удаление битума', price: 400, from: true},
    {name: 'Холодный воск', price: [300, 350, 400, 450]},
    {name: 'Антидождь на стёкла', price: 500},
    {name: 'Мойка днища', price: [400, 500, 600, 700]},
    {name: 'Мойка двигателя с консервацией', price: [1500, 1500, 1800, 1800]},
  ]},
  {group: 'Салон', icon: IconArmchair, items: [
    {name: 'Пылесос салона', price: [400, 450, 500, 550]},
    {name: 'Влажная уборка пластика', price: [400, 450, 500, 550]},
    {name: 'Стёкла изнутри', price: 300},
    {name: 'Пылесос багажника', price: 200},
    {name: 'Чистка и кондиционер кожи', price: [1500, 1800, 2000, 2200]},
    {name: 'Озонирование от запахов', price: 1000},
  ]},
  {group: 'Колёса и зима', icon: IconWheel, items: [
    {name: 'Чернение шин', price: 200},
    {name: 'Мойка дисков с очистителем', price: [400, 400, 500, 500]},
    {name: 'Мойка колёсных арок', price: [300, 350, 400, 450]},
    {name: 'Продувка замков и зеркал', price: 200},
    {name: 'Силикон на уплотнители дверей', price: 300},
  ]},
];

const care = [
  {photo: 'mitt', title: 'Две варежки, два ведра', text: 'Чистая варежка касается лака только после ополаскивания. Песок остаётся в ведре, а не на кузове.'},
  {photo: 'wheels', title: 'Отдельный инвентарь для дисков', text: 'Щётки для колёс никогда не касаются кузова. Тормозная пыль не попадает на лак.'},
  {photo: 'drying', title: 'Сушка без скребков', text: 'Только мягкая микрофибра: промакиваем, а не трём. Разводов не остаётся.'},
  {photo: 'interior', title: 'Аккуратно в салоне', text: 'Узкие насадки для швов и карманов. Вещи остаются на своих местах.'},
];

const handover = [
  {title: 'Запишитесь на время', text: 'В мессенджере или по телефону. Без очереди и ожидания.'},
  {title: 'Оставьте ключи', text: 'Принимаем машину и фотографируем кузов при вас.'},
  {title: 'Занимайтесь делами', text: 'Вы дома, машина в работе. До мойки пара минут пешком.'},
  {title: 'Заберите готовую', text: 'Напишем в мессенджер, когда всё будет готово.'},
];

const detailing = [
  {slug: 'khimchistka', photo: 'khimchistka', icon: IconArmchair, tag: 'Пятна, запахи, шерсть', text: 'Сдали утром, забрали вечером.'},
  {slug: 'polirovka', photo: 'polirovka', icon: IconSparkles, tag: 'Блеск без паутинки'},
  {slug: 'zashchita-plenkoy', photo: 'plenka', icon: IconShieldCheck, tag: 'Защита от сколов'},
  {slug: 'shinomontazh', photo: 'shinomontazh', icon: IconWheel, tag: 'Сезонная смена колёс'},
];

// Демо-отзывы: заменить реальными из Яндекс Карт.
// Настоящие отзывы из Яндекс Карт (оценка 5), цитаты дословно, сокращения отмечены «…».
// Источник: reviewsUrl (выше), сверено 9 декабря 2026.
const reviews = [
  {name: 'Дмитрий Гарелин', date: '2 января 2024', text: 'Моют качественно, средний ценовой сегмент. Предлагают уместные доп услуги с пояснением, что и для чего (не навязывают). … Если большая очередь, предлогают оставить ключи, можно уехать или уйти по своим делам, потом забрать чистую машину, несколько раз так делал, без нареканий.'},
  {name: 'Robert California', date: '31 октября 2026', text: 'Записались на время на шиномонтаж, машина большая и тяжёлая (Танк 400), обслужили даже раньше. Качественно, вежливо, отличная зона ожидания. По персоналу и работе виден профессионализм.'},
  {name: 'Сергей Печёркин', date: '8 ноября 2026', text: 'Отличная мойка, года три пользуюсь, ни одного нарекания. … У меня три из четырех дисков уже не совсем круглые. Однако это не помешало мастеру идеально отбалансировать колеса.'},
]

const faq = [
  {q: 'Нужно ли записываться заранее?', a: 'Лучше записаться, тогда вы приедете точно ко времени. Если окно свободно, примем и без записи.'},
  {q: 'Сколько длится мойка?', a: 'Мойка кузова занимает около 30 минут, комплексная около 1,5 часа. Точное время зависит от размера и состояния машины.'},
  {q: 'Можно оставить машину и уйти?', a: 'Да. Примем ключи, сфотографируем кузов при вас и напишем в мессенджер, когда автомобиль будет готов.'},
  {q: 'Моете ли машины с плёнкой и керамикой?', a: 'Да. Используем pH-нейтральные составы и мягкий инвентарь, которые не вредят защитным покрытиям.'},
  {q: 'Моете зимой? Не замёрзнут ли замки?', a: 'Моем круглый год. После мойки продуваем замки, уплотнители и зеркала, вытираем проёмы дверей.'},
  {q: 'Как можно оплатить?', a: 'Картой или переводом. Для компаний есть безналичный расчёт с документами.'},
];

const rub = (n: number) => n.toLocaleString('ru-RU') + ' ₽';
const delay = (i: number) => ({'--i': i} as CSSProperties);

function Head({eyebrow, title, lead, id, row, aside}: {eyebrow: string; title: React.ReactNode; lead?: string; id: string; row?: boolean; aside?: React.ReactNode}) {
  return <div className={'section-head reveal' + (row ? ' row' : '')}>
    <div>
      <h2 id={id}>{title}</h2>
      {lead && !row && <p className="section-lead">{lead}</p>}
    </div>
    {row && (aside ?? (lead && <p className="section-lead">{lead}</p>))}
  </div>;
}

/** Сравнение «до / после» на компоненте Compare (Aceternity): наведение / палец / стрелки, автопрокрутка. */
function BeforeAfter() {
  return <div className="compare reveal">
    <Compare firstImage="/media/wash/before.webp" secondImage="/media/wash/after.webp"
      firstAlt="Автомобиль до мойки" secondAlt="Чистый автомобиль после мойки"
      className="compare-ace" slideMode="hover" autoplay={!reduceMotion()} autoplayDuration={4000}>
      <span className="compare-label before">До</span>
      <span className="compare-label after">После</span>
    </Compare>
  </div>;
}

/** Шаги приёмки: золотая линия заполняется по мере прокрутки. */
function Handover({onBook}: {onBook: () => void}) {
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
        <h2 id="handover-title">Оставьте машину, мы напишем, когда она готова</h2>
      </div>
      <ol className="handover-steps" ref={list} style={{'--progress': progress} as CSSProperties}>
        {handover.map((step, i) => <li key={step.title} className={progress * handover.length > i + .15 ? 'done' : ''}>
          <span className="step-number">{i + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div>
        </li>)}
      </ol>
      <button className="gold reveal" onClick={onBook}>Записаться на время</button>
    </div>
  </section>;
}

export function WashPage({onBook}: {onBook: () => void}) {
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
    <section className="wash-facts" aria-label="Коротко о мойке">
      <div className="reveal" style={delay(0)}><i className="fact-icon" aria-hidden="true"><IconWallet stroke={1.6}/></i><strong>от <AnimatedNumber value={650} from={0}/> ₽</strong><span>мойка кузова</span></div>
      <div className="reveal" style={delay(1)}><i className="fact-icon" aria-hidden="true"><IconClockHour4 stroke={1.6}/></i><strong><AnimatedNumber value={30} from={0}/> минут</strong><span>мойка кузова седана</span></div>
      <a className="reveal fact-link" style={delay(2)} href={reviewsUrl} target="_blank" rel="noopener noreferrer" aria-label="Рейтинг 5,0 — 610 оценок в Яндекс Картах, открыть отзывы">
        <i className="fact-icon yandex" aria-hidden="true"><img src="/icons/yandex.png" alt="" width="46" height="46"/></i>
        <strong><AnimatedNumber value={5} from={0}/>,0 ★</strong><span className="fact-more">610 оценок в Яндекс Картах</span>
      </a>
      <div className="reveal" style={delay(3)}><i className="fact-icon" aria-hidden="true"><IconHomeHeart stroke={1.6}/></i><strong>Рядом с домом</strong><span>оставьте машину и заберите позже</span></div>
    </section>

    <section className="wash-section compare-section" aria-labelledby="compare-title">
      <div className="compare-copy reveal">
        <h2 id="compare-title">До и после одной ручной мойки</h2>
        <p className="section-lead">После зимней дороги на кузове остаются соль, реагенты и песок. Мы смываем их без щёток и абразива, поэтому лак не царапается.</p>
        <ul className="compare-points">
          <li><i aria-hidden="true"><IconSnowflake stroke={1.6}/></i><strong>Соль и реагенты</strong><span>нейтрализуем пеной до первого касания</span></li>
          <li><i aria-hidden="true"><IconSparkles stroke={1.6}/></i><strong>Стёкла и зеркала</strong><span>без разводов снаружи и изнутри</span></li>
          <li><i aria-hidden="true"><IconWind stroke={1.6}/></i><strong>Сушка</strong><span>микрофибра и продувка щелей</span></li>
        </ul>
        <div className="compare-actions">
          <button className="gold" onClick={onBook}>Записаться на мойку</button>
          <button className="outlined" onClick={() => document.getElementById('prices')?.scrollIntoView({behavior: 'smooth'})}>Смотреть цены</button>
        </div>
      </div>
      <BeforeAfter/>
    </section>

    <section className="wash-section alt" id="prices" aria-labelledby="prices-title">
      <Head id="prices-title" eyebrow="Цены" title="Стоимость мойки" row
        aside={<div className="class-tabs reveal" role="tablist" aria-label="Класс автомобиля">
          {classes.map((name, i) => <button key={name} role="tab" aria-selected={carClass === i} onClick={() => setCarClass(i)}>{name}</button>)}
          <span className="tab-glider" style={{'--tab': carClass} as CSSProperties} aria-hidden="true"/>
        </div>}/>
      <div className="package-grid">
        {packages.map((item, i) => <article key={item.name} className={'package-card reveal' + (item.featured ? ' featured' : '')} style={delay(i)}>
          {item.featured && <span className="price-badge">Чаще всего выбирают</span>}
          <div className="package-head">
            <div><h3>{item.name}</h3><p>{item.lead}</p></div>
            <span className="price-time">{item.time}</span>
          </div>
          <strong className="price-value"><small>от</small> <AnimatedNumber value={item.values[carClass]} from={item.values[0]}/> ₽</strong>
          <ul className="package-features">
            {packageFeatures.map(f => <li key={f.name} className={i >= f.from ? 'on' : 'off'}>
              {i >= f.from ? <IconCheck aria-label="входит" stroke={2.2}/> : <IconMinus aria-label="не входит" stroke={1.6}/>}{f.name}
            </li>)}
          </ul>
          <button className={item.featured ? 'gold' : 'outlined'} onClick={onBook}>Записаться</button>
        </article>)}
      </div>

      <div className="extras reveal">
        <div className="extras-head">
          <h3>Дополнительные услуги</h3>
          <p>Добавим к любому пакету. Цены для класса «{classes[carClass]}».</p>
        </div>
        <div className="extras-grid">
          {extras.map(g => <div key={g.group} className="extras-group">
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
        <p><strong>Не знаете, что выбрать?</strong> Пришлите фото машины в мессенджер, и мы подскажем пакет и точную цену.</p>
        <button className="gold" onClick={onBook}>Подобрать мойку</button>
      </div>
    </section>

    <Handover onBook={onBook}/>

    <section className="wash-section alt" aria-labelledby="care-title">
      <Head id="care-title" eyebrow="Бережно к лаку" title="Как мы моем, чтобы не было царапин"
        lead="Большинство микроцарапин появляется не на дороге, а на мойке. Поэтому мы моем руками и по правилам детейлинга."/>
      <div className="care-grid">
        {care.map((item, i) => <article key={item.photo} className="care-card reveal" style={delay(i)}>
          <div className="care-photo"><img src={'/media/wash/' + item.photo + '.webp'} alt="" loading="lazy" width="800" height="450"/></div>
          <div className="care-copy"><span className="care-number">{String(i + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.text}</p></div>
        </article>)}
      </div>
    </section>

    <section className="wash-section" aria-labelledby="detailing-title">
      <Head id="detailing-title" eyebrow="Детейлинг" title="Пока машина у нас, можно сделать больше, чем мойку" row
        lead="Химчистка, полировка, плёнка и шиномонтаж в том же боксе. Никуда не нужно ехать."/>
      <div className="detailing-grid">
        {detailing.map((item, i) => {
          const s = services.find(x => x.slug === item.slug)!;
          return <a key={item.slug} className={'detailing-card reveal' + (i === 0 ? ' big' : '') + (i === 3 ? ' wide' : '')} style={delay(i)} href={servicePath(item.slug)}>
            <img src={'/media/services/' + item.photo + '.webp'} alt="" loading="lazy"/>
            <span className="detailing-copy">
              <span className="detailing-icon" aria-hidden="true"><item.icon stroke={1.75}/></span>
              <span className="detailing-tag">{item.tag}</span>
              <strong>{s.navLabel ?? s.name}</strong>
              {item.text && <span className="detailing-text">{item.text}</span>}
              <span className="detailing-more">Подробнее</span>
            </span>
          </a>;
        })}
      </div>
    </section>

    <section className="wash-section membership" aria-labelledby="membership-title">
      <img className="membership-bg" src="/media/wash/clean-car.webp" alt="" loading="lazy"/>
      <div className="membership-copy reveal">
        <h2 id="membership-title">Абонемент: пятая мойка в подарок</h2>
        <p className="section-lead">Для жителей посёлка и компаний: запись в приоритете и безналичный расчёт.</p>
        <div className="membership-ticks" aria-label="Пять моек: четыре оплаченных, пятая в подарок">
          {[1, 2, 3, 4, 5].map(n => <span key={n} className={n === 5 ? 'gift' : ''} style={delay(n)}>{n === 5 ? '★' : n}</span>)}
        </div>
        <button className="gold" onClick={onBook}>Оформить абонемент</button>
      </div>
    </section>

    <section className="wash-section alt" aria-labelledby="reviews-title">
      <Head id="reviews-title" eyebrow="Отзывы" title="Нам доверяют соседи" row
        aside={<a className="rating-pill reveal" href={reviewsUrl} target="_blank" rel="noopener noreferrer">
          <strong>5,0</strong><span className="stars" aria-hidden="true">★★★★★</span><span>610 оценок в Яндекс Картах</span>
        </a>}/>
      <div className="review-grid">
        {reviews.map((r, i) => <figure key={r.name} className="review-card reveal" style={delay(i)}>
                    <blockquote>{r.text}</blockquote>
          <figcaption><span><strong>{r.name}</strong><small>Яндекс Карты, {r.date}</small></span></figcaption>
        </figure>)}
      </div>
    </section>

    <section className="wash-section faq-section" aria-labelledby="faq-title">
      <Head id="faq-title" eyebrow="Вопросы" title="Частые вопросы" lead="Не нашли ответ? Напишите нам в мессенджер."/>
      <div className="faq-list reveal">
        {faq.map((item, i) => {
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
        <h2 id="cta-title">Запишитесь на мойку в удобное время</h2>
        <p className="section-lead">Оставьте телефон, и мы подтвердим время в мессенджере.</p>
        <button className="gold" onClick={onBook}>Записаться</button>
      </div>
      <dl className="cta-contacts reveal" style={delay(1)}>
        <div><dt>Адрес</dt><dd>Красногорск, КП Никольский парк,<br/>{address}</dd></div>
        <div><dt>Режим работы</dt><dd>Ежедневно до 21-00</dd></div>
        <div><dt>Как добраться</dt><dd><a href={mapsUrl} target="_blank" rel="noopener noreferrer">Открыть в Яндекс Картах</a></dd></div>
      </dl>
    </section>

    <footer className="wash-footer">
      <span><img src="/icons/zhuravli-crane.svg" width="28" height="27" alt=""/> ЖУРАВЛИ</span>
      <span>Мойка и детейлинг в Красногорске</span>
      <a className="made-by" href="https://allerhand.ru" target="_blank" rel="noopener">Сделано в Allerhand</a>
    </footer>

    <div className={'mobile-bar' + (bar ? ' show' : '')} aria-hidden={!bar}>
      <button className="outlined" tabIndex={bar ? 0 : -1} onClick={() => document.getElementById('prices')?.scrollIntoView({behavior: 'smooth'})}>Цены</button>
      <button className="gold" tabIndex={bar ? 0 : -1} onClick={onBook}>Записаться</button>
    </div>
  </div>;
}
