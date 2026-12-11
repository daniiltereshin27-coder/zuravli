import {useRef, type CSSProperties} from 'react';
import {IconClock, IconMapPin, IconMessageCircle} from '@tabler/icons-react';
import {ContactIcons} from './ContactIcons';
import {crossCards} from './content';
import {MapsCard} from './DetailingIntro';
import {address, hours, mapsUrl, routeUrl} from './business';
import {useReveal} from './motion';
import './wash-page.css';
import './contacts.css';

const delay = (i: number) => ({'--i': i} as CSSProperties);
const mapWidget = 'https://yandex.ru/map-widget/v1/?ll=37.251905%2C55.845219&z=16&oid=1170423485&ol=biz';
const external = {target: '_blank', rel: 'noopener noreferrer'};

/** Страница «Контакты»: адрес, режим работы, способы связи, карта и все услуги. */
export function ContactsPage({onBook}: {onBook: () => void}) {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  return <>
    <main className="contacts-hero">
      <div className="scene">
        <picture>
          <source media="(max-width:760px)" srcSet="/media/v1/mobile.webp"/>
          <img alt="" fetchPriority="high" src="/media/v1/finish.webp"/>
        </picture>
      </div>
      <div className="copy detailing-intro">
        <p className="location">Красногорск · КП Никольский парк<span className="open-chip"><i aria-hidden="true"/>{hours}</span></p>
        <h1><span className="service-title">Контакты</span>{' '}<br/>автомойки «Журавли»</h1>
        <p className="description">Автомойка «Журавли» находится в Красногорске, в КП Никольский парк, по адресу {address}. Здесь можно помыть автомобиль, заказать детейлинг или сезонную замену колёс.</p>
        <div className="actions">
          <button className="gold" onClick={onBook}>Записаться на время</button>
          <a className="outlined button-link" href={routeUrl} {...external}>Построить маршрут</a>
        </div>
        <MapsCard/>
        <div className="map-address">{address}<a href={mapsUrl} {...external}>На карте</a></div>
      </div>
    </main>

    <div className="wash-page contacts-page" ref={root}>
      <section className="wash-section" aria-labelledby="reach-title">
        <div className="section-head reveal">
          <div>
            <h2 id="reach-title">Как с нами связаться</h2>
            <p className="section-lead">Запишем на точное время и напишем, когда машина будет готова.</p>
          </div>
        </div>
        <div className="contact-cards">
          <article className="contact-card reveal" style={delay(0)}>
            <i className="fact-icon" aria-hidden="true"><IconMapPin stroke={1.6}/></i>
            <h3>Адрес</h3>
            <p>Красногорск, КП Никольский парк,<br/>{address}</p>
            <a href={mapsUrl} {...external}>Открыть в Яндекс Картах</a>
          </article>
          <article className="contact-card reveal" style={delay(1)}>
            <i className="fact-icon" aria-hidden="true"><IconClock stroke={1.6}/></i>
            <h3>Режим работы</h3>
            <p>{hours}</p>
            <p className="contact-note">Работаем по записи на время. Если окно свободно, примем и без записи.</p>
          </article>
          <article className="contact-card reveal" style={delay(2)}>
            <i className="fact-icon" aria-hidden="true"><IconMessageCircle stroke={1.6}/></i>
            <h3>Позвонить или написать</h3>
            <p className="contact-note">Пришлите фото машины в мессенджер, и мы подскажем услугу и цену.</p>
            <ContactIcons/>
          </article>
        </div>
      </section>

      <section className="wash-section alt route-section" aria-labelledby="route-title">
        <div className="route-copy reveal">
          <h2 id="route-title">Как к нам добраться</h2>
          <ol className="route-steps">
            <li><strong>Постройте маршрут</strong><span>Навигатор приведёт прямо к нам: {address}.</span></li>
            <li><strong>Живёте в посёлке?</strong><span>Оставьте машину и возвращайтесь домой пешком. Напишем, когда она будет готова.</span></li>
            <li><strong>Не нашли нас?</strong><span>Напишите в мессенджер, подскажем дорогу.</span></li>
          </ol>
          <div className="compare-actions">
            <a className="gold button-link" href={routeUrl} {...external}>Построить маршрут</a>
            <button className="outlined" onClick={onBook}>Записаться</button>
          </div>
        </div>
        <div className="route-map reveal" style={delay(1)}>
          <iframe src={mapWidget} title="Журавли на Яндекс Картах" loading="lazy" allowFullScreen/>
        </div>
      </section>

      <section className="wash-section" aria-labelledby="services-title">
        <div className="section-head row reveal">
          <div><h2 id="services-title">Что делаем в боксе</h2></div>
          <p className="section-lead">Мойка, химчистка, полировка, плёнка и шиномонтаж в одном месте.</p>
        </div>
        <div className="detailing-grid">
          {crossCards.map((item, i) =>
            <a key={item.key} className={'detailing-card reveal' + (i === 0 ? ' big' : '')} style={delay(i)} href={item.href}>
              <img src={item.photo} alt="" loading="lazy"/>
              <span className="detailing-copy">
                <span className="detailing-icon" aria-hidden="true"><item.icon stroke={1.75}/></span>
                {item.tag && <span className="detailing-tag">{item.tag}</span>}
                <strong>{item.title}</strong>
                {i === 0 && item.text && <span className="detailing-text">{item.text}</span>}
                <span className="detailing-more">Подробнее</span>
              </span>
            </a>)}
        </div>
      </section>

      <footer className="wash-footer">
        <span><img src="/icons/zhuravli-crane.svg" width="28" height="27" alt=""/> ЖУРАВЛИ</span>
        <span>Мойка и детейлинг в Красногорске</span>
        <a className="made-by" href="https://allerhand.ru" target="_blank" rel="noopener">Сделано в Allerhand</a>
      </footer>

      <div className="mobile-bar show">
        <span className="mobile-bar-label">Связаться<br/>с нами</span>
        <ContactIcons/>
      </div>
    </div>
  </>;
}
