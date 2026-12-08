import {service} from './services';
const organizationUrl = 'https://yandex.ru/maps/org/zhuravli/1170423485/';
export const mapsUrl = organizationUrl + '?ll=37.251905%2C55.845219&z=18';
export const address = 'ул. Александра Блока, 1Б';

type Props = {
  onEstimate: () => void;
  onServices: () => void;
};

export function DetailingIntro({ onEstimate, onServices }: Props) {
  return (
    <div className="copy detailing-intro">
      <p className="location">Красногорск · КП Никольский парк</p>
      {service ? <h1><span className="service-title">{service.name}</span><br />{service.subject}</h1> : <h1><span className="service-title">Мойка и детейлинг</span><br />с вниманием к деталям</h1>}
      <p className="description">{service?.description ?? 'Комплексная мойка, химчистка салона и полировка.'}</p>
      <div className="actions">
        <button className="gold" onClick={onEstimate}>Уточнить стоимость и время</button>
        <button className="outlined" onClick={onServices}>Услуги и цены</button>
      </div>
      <a className="maps-card" href={organizationUrl + 'reviews/'} target="_blank" rel="noopener noreferrer"
         aria-label="Отзывы в Яндекс Картах. Рейтинг 5,0, 610 оценок">
        <span className="maps-brand">
          <svg viewBox="0 0 24 32" aria-hidden="true"><path fill="#ff4337" d="M12 0a12 12 0 0 0-12 12c0 6 6 11 12 20 6-9 12-14 12-20A12 12 0 0 0 12 0Z"/><circle cx="12" cy="12" r="4.5" fill="white"/></svg>
          <span>Яндекс<br />Карты</span>
        </span>
        <span className="maps-stat"><strong>5,0</strong><span className="stars" aria-hidden="true">★★★★★</span></span>
        <span className="maps-stat"><strong>610</strong><span>оценок</span></span>
      </a>
      <div className="map-address">{address}<a href={mapsUrl} target="_blank" rel="noopener noreferrer">На карте</a></div>
    </div>
  );
}
