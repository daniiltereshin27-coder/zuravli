import {service} from './services';
const organizationUrl = 'https://yandex.ru/maps/org/zhuravli/1170423485/';
export const mapsUrl = organizationUrl + '?ll=37.251905%2C55.845219&z=18';
export const address = 'ул. Александра Блока, 1Б';
export const hours = 'Ежедневно до 21:00';

export const routeUrl = 'https://yandex.ru/maps/?rtext=~55.845219%2C37.251905&rtt=auto';

/** Карточка рейтинга в Яндекс Картах. */
export function MapsCard() {
  return (
  <a className="maps-card" href={organizationUrl + 'reviews/'} target="_blank" rel="noopener noreferrer"
     aria-label="Отзывы в Яндекс Картах. Рейтинг 5,0, 610 оценок">
    <span className="maps-brand">
      <svg viewBox="0 0 24 32" aria-hidden="true"><path fill="#ff4337" d="M12 0a12 12 0 0 0-12 12c0 6 6 11 12 20 6-9 12-14 12-20A12 12 0 0 0 12 0Z"/><circle cx="12" cy="12" r="4.5" fill="white"/></svg>
      <span>Яндекс<br />Карты</span>
    </span>
    <span className="maps-stat"><strong>5,0</strong><span className="stars" aria-hidden="true">★★★★★</span></span>
    <span className="maps-stat"><strong>610</strong><span>оценок</span></span>
  </a>
  );
}

type Props = {
  onEstimate: () => void;
  onServices: () => void;
};

export function DetailingIntro({ onEstimate, onServices }: Props) {
  return (
    <div className="copy detailing-intro">
      <p className="location">Красногорск · КП Никольский парк<span className="open-chip"><i aria-hidden="true" />{hours}</span></p>
      {service
        ? <h1><span className="service-title">{service.name}</span>{' '}<br />{service.subject}</h1>
        : <h1><span className="service-title">Автомойка и детейлинг</span>{' '}<br />рядом с домом</h1>}
      <p className="description">{service?.description ?? <>Ручная мойка <strong className="hero-price">от 650 ₽</strong> за 30 минут. Химчистка, полировка и защита плёнкой в одном боксе.</>}</p>
      <div className="actions">
        <button className="gold" onClick={onEstimate}>{service ? 'Записаться' : 'Записаться на мойку'}</button>
        <button className="outlined" onClick={onServices}>Смотреть цены</button>
      </div>
      <MapsCard/>
      <div className="map-address">{address}<a href={mapsUrl} target="_blank" rel="noopener noreferrer">На карте</a></div>
    </div>
  );
}
