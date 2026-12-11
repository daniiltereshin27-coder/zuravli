import {address, mapsUrl, organizationUrl, siteOrigin} from './business';
import {service, servicePath, contactsPath, isContactsPage} from './services';
import {lookupPage} from './content';

const homeMeta = {
  title: 'Автомойка и детейлинг в Красногорске, КП Никольский парк — Журавли',
  description: 'Ручная мойка, химчистка салона, полировка, защитная плёнка и шиномонтаж в КП Никольский парк. Состав услуг, прайс и маршрут к автомойке «Журавли».',
};

export function pageMetadata() {
  const contacts = isContactsPage();
  const path = contacts ? contactsPath : service ? servicePath(service.slug) : '/';
  const url = siteOrigin + path;
  const title = contacts ? 'Контакты автомойки «Журавли» в Красногорске — адрес и маршрут' : service?.seoTitle ?? homeMeta.title;
  const description = contacts ? `Автомойка «Журавли», Красногорск, КП Никольский парк, ${address}. Адрес, режим работы и автомобильный маршрут на Яндекс Картах.` : service?.seoDescription ?? homeMeta.description;
  const image = siteOrigin + '/media/' + (service?.slug ?? 'v1') + '/finish.webp';
  const business = {'@id': siteOrigin + '/#business'};
  const website = {'@id': siteOrigin + '/#website'};
  const faq = lookupPage(service?.slug).faq;
  const graph = [
    {...business, '@type': 'AutoWash', name: 'Журавли', url: siteOrigin + '/', image: siteOrigin + '/media/v1/finish.webp',
      sameAs: [organizationUrl], hasMap: mapsUrl, areaServed: 'Красногорск',
      address: {'@type': 'PostalAddress', streetAddress: 'КП Никольский парк, ' + address, addressLocality: 'Красногорск', addressRegion: 'Московская область', addressCountry: 'RU'},
      geo: {'@type': 'GeoCoordinates', latitude: 55.845219, longitude: 37.251905}},
    {...website, '@type': 'WebSite', name: 'Журавли', url: siteOrigin + '/', publisher: business, inLanguage: 'ru'},
    {'@id': url + '#page', '@type': contacts ? 'ContactPage' : 'WebPage', url, name: title, description, inLanguage: 'ru',
      isPartOf: website, about: business, mainEntity: contacts ? business : {'@id': url + '#service'}},
    ...(contacts ? [] : [
      {'@id': url + '#service', '@type': 'Service', name: service ? service.name + ' ' + service.subject : 'Мойка автомобиля', url, description, provider: business, areaServed: 'Красногорск'},
      {'@id': url + '#faq', '@type': 'FAQPage', isPartOf: {'@id': url + '#page'}, mainEntity: faq.map(f => ({'@type': 'Question', name: f.q, acceptedAnswer: {'@type': 'Answer', text: f.a}}))},
    ]),
  ];
  return {title, description, url, graph: {'@context': 'https://schema.org', '@graph': graph}, og: {
    'og:type': 'website', 'og:locale': 'ru_RU', 'og:site_name': 'Журавли', 'og:title': title,
    'og:description': description, 'og:url': url, 'og:image': image,
  }};
}

/** Also updates the head on in-document navigation. The build uses the same data. */
export function applySeo() {
  const meta = pageMetadata();
  document.title = meta.title;
  document.querySelector<HTMLMetaElement>('meta[name="description"]')!.content = meta.description;
  for (const [key, value] of Object.entries(meta.og)) {
    let el = document.querySelector<HTMLMetaElement>(`meta[property="${key}"]`);
    if (!el) { el = document.createElement('meta'); el.setAttribute('property', key); document.head.append(el); }
    el.content = value;
  }
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.append(link); }
  link.href = meta.url;
  let ld = document.getElementById('ld-json');
  if (!ld) { ld = document.createElement('script'); ld.id = 'ld-json'; ld.setAttribute('type', 'application/ld+json'); document.head.append(ld); }
  ld.textContent = JSON.stringify(meta.graph);
}
