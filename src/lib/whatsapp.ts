import { SITE } from "../config";

const MAX_MESSAGE = 2000;

/** Link do WhatsApp com número fixo e mensagem sempre codificada. */
export function whatsappLink(message: string = SITE.defaultQuote): string {
  const text = encodeURIComponent(message.slice(0, MAX_MESSAGE));
  return `https://wa.me/${SITE.whatsappNumber}?text=${text}`;
}
