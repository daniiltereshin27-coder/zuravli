export function ContactIcons() {
  return (
    <span className="contact-icons" role="group" aria-label="Способы связи">
      <svg className="phone-symbol" viewBox="0 0 24 24" role="img" aria-label="Телефон">
        <path d="M6.5 3.5 4.2 4.6c-.9.5-1.1 1.6-.8 2.8 1.6 6.5 6.5 11.4 13 13 .9.2 2 .1 2.5-.8l1.3-2.4c.2-.5.1-.9-.4-1.2l-3.6-1.8c-.4-.2-.8-.1-1.1.2l-1.5 1.5c-2.6-1.2-4.4-3-5.6-5.6l1.5-1.5c.3-.3.4-.7.2-1.1L7.8 4c-.3-.6-.8-.8-1.3-.5Z"/>
      </svg>
      <img src="/icons/max.svg" alt="MAX" width="29" height="29" />
      <img src="/icons/telegram.svg" alt="Telegram" width="29" height="29" />
      <img src="/icons/whatsapp.svg" alt="WhatsApp" width="29" height="29" />
    </span>
  );
}
