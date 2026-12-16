import { site } from '@/data/site';

/** Builds a safe, URL-encoded WhatsApp link. Works with or without a configured number. */
export function whatsappUrl(message: string, number: string = site.whatsappNumber): string {
  const digits = number.replace(/\D/g, '');
  const text = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}

export const defaultEnquiry =
  'Hello Shivay Interior Hub, I would like to book a consultation. Please share the next steps.';

export function productEnquiry(name: string, category: string, link?: string): string {
  const lines = [
    `Hello Shivay Interior Hub, I am interested in ${name} (${category}).`,
    'Please share the price, available options, and further details.',
  ];
  if (link) lines.push(link);
  return lines.join('\n');
}

export function serviceEnquiry(name: string): string {
  return `Hello Shivay Interior Hub, I would like to enquire about your ${name} service. Please share further details.`;
}
