import {homeMeta} from './navigation';
import {servicePath, type services} from './services';
import {lookupPage} from './content';
import {address, mapsUrl} from './DetailingIntro';

type Service = (typeof services)[number] | undefined;

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el); }
  el.content = value;
}

/** Title, description, canonical, Open Graph и Schema.org для текущей страницы. */
export function applySeo(service: Service) {
  const title = service ? service.seoTitle : homeMeta.title;
  const description = service ? service.seoDescription : homeMeta.description;
  const url = location.origin + (service ? servicePath(service.slug) : '/');
  const image = location.origin + '/media/' + (service ? service.slug : 'v1') + '/finish.webp';
  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:locale', 'ru_RU');
  setMeta('property', 'og:site_name', 'Журавли');
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:image', image);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
  canonical.href = url;

  const page = lookupPage(service?.slug);
  const from = Math.min(...page.prices.packages.map(p => p.values[0]));
  const business = location.origin + '/#business';
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AutoWash', '@id': business, name: 'Журавли', url: location.origin + '/', image,
        description: homeMeta.description,
        address: {'@type': 'PostalAddress', streetAddress: address + ', КП Никольский парк', addressLocality: 'Красногорск', addressRegion: 'Московская область', addressCountry: 'RU'},
        geo: {'@type': 'GeoCoordinates', latitude: 55.845219, longitude: 37.251905},
        hasMap: mapsUrl,
      },
      {
        '@type': 'Service', name: service ? service.name + ' ' + service.subject : 'Мойка автомобиля',
        description, url, provider: {'@id': business}, areaServed: 'Красногорск',
        offers: {'@type': 'Offer', priceCurrency: 'RUB', price: from, priceSpecification: {'@type': 'PriceSpecification', minPrice: from, priceCurrency: 'RUB'}},
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faq.map(f => ({'@type': 'Question', name: f.q, acceptedAnswer: {'@type': 'Answer', text: f.a}})),
      },
    ],
  };
  let ld = document.getElementById('ld-json');
  if (!ld) { ld = document.createElement('script'); ld.id = 'ld-json'; ld.setAttribute('type', 'application/ld+json'); document.head.append(ld); }
  ld.textContent = JSON.stringify(data);
}
