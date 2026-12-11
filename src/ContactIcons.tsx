/**
 * Контакты для связи. Заполните ссылки — значки на всём сайте (шапка, меню,
 * нижняя панель на телефоне) сразу станут вести туда.
 * Пока ссылка пустая, нажатие на значок открывает окно «Контакты».
 *
 * phone:    'tel:+79990000000'
 * max:      'https://max.ru/u/…'
 * telegram: 'https://t.me/…'
 * whatsapp: 'https://wa.me/79990000000'
 */
export const contactLinks = {
  phone: '',
  max: '',
  telegram: '',
  whatsapp: '',
};

const openContacts = () => dispatchEvent(new Event('zhuravli:contacts'));

function Phone() {
  return <svg className="phone-symbol" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.5 3.5 4.2 4.6c-.9.5-1.1 1.6-.8 2.8 1.6 6.5 6.5 11.4 13 13 .9.2 2 .1 2.5-.8l1.3-2.4c.2-.5.1-.9-.4-1.2l-3.6-1.8c-.4-.2-.8-.1-1.1.2l-1.5 1.5c-2.6-1.2-4.4-3-5.6-5.6l1.5-1.5c.3-.3.4-.7.2-1.1L7.8 4c-.3-.6-.8-.8-1.3-.5Z"/>
  </svg>;
}

const items = [
  {key: 'phone', label: 'Позвонить', icon: <Phone/>},
  {key: 'max', label: 'Написать в MAX', icon: <img src="/icons/max.svg" alt="" width="29" height="29"/>},
  {key: 'telegram', label: 'Написать в Telegram', icon: <img src="/icons/telegram.svg" alt="" width="29" height="29"/>},
  {key: 'whatsapp', label: 'Написать в WhatsApp', icon: <img src="/icons/whatsapp.svg" alt="" width="29" height="29"/>},
] as const;

export function ContactIcons({tabIndex}: {tabIndex?: number}) {
  return (
    <span className="contact-icons" role="group" aria-label="Способы связи">
      {items.map(item => {
        const href = contactLinks[item.key];
        return href
          ? <a key={item.key} className="contact-icon" href={href} aria-label={item.label} tabIndex={tabIndex}
              {...(href.startsWith('http') ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>{item.icon}</a>
          : <button key={item.key} type="button" className="contact-icon" aria-label={item.label} tabIndex={tabIndex} onClick={openContacts}>{item.icon}</button>;
      })}
    </span>
  );
}
