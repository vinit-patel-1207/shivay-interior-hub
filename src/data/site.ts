/**
 * Central site configuration.
 *
 * IMPORTANT — fill in the verified business details below before launch.
 * Anything left as an empty string is simply hidden on the website
 * (nothing is invented or shown as a placeholder to visitors).
 */
export const site = {
  name: 'Shivay Interior Hub',
  /** Must match the live domain exactly (the bare domain redirects to www). */
  url: 'https://www.shivayinteriorhub.com',
  tagline: 'Design. Furnish. Transform.',
  description:
    'Shivay Interior Hub offers 3D interior design, turnkey projects, customised furniture, wooden and PVC solutions, and hardware materials — wholesale and retail.',

  /** WhatsApp number in international format, digits only — e.g. "919876543210". */
  whatsappNumber: '916353282177',
  /** Display phone number, e.g. "+91 98765 43210". */
  phone: '+91 63532 82177',
  email: 'shivayinteriorhub01@gmail.com',
  /** Full postal address (single line or with \n). */
  address: 'GF-1, Vedant Residency,\nNear Maruti Suzuki Showroom,\nVastral, Ahmedabad, Gujarat 382418',
  /** Same address in parts, for Google's structured data. */
  postal: {
    street: 'GF-1, Vedant Residency, Near Maruti Suzuki Showroom, Vastral',
    city: 'Ahmedabad',
    region: 'Gujarat',
    postalCode: '382418',
    country: 'IN',
  },
  /** Business hours, e.g. "Mon – Sat, 10:00 am – 7:00 pm". */
  hours: '',
  /** Google Maps embed URL (the src of the "Embed a map" iframe). */
  mapEmbedUrl:
    'https://www.google.com/maps?q=' +
    encodeURIComponent('Vedant Residency, near Maruti Suzuki Showroom, Vastral, Ahmedabad, Gujarat') +
    '&output=embed',
  /** Opens Google Maps directions to the address. */
  mapLinkUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Vedant Residency, near Maruti Suzuki Showroom, Vastral, Ahmedabad, Gujarat'),

  /**
   * Contact-form endpoint (e.g. a Formspree URL "https://formspree.io/f/xxxx").
   * While empty, the contact form sends the enquiry through WhatsApp instead.
   */
  formEndpoint: '',

  social: {
    instagram: '',
    facebook: '',
    youtube: '',
    linkedin: '',
  },

  credit: { label: 'Twinflow Solutions', url: 'https://www.twinflowsolutions.com' },
} as const;

/** Where every "Book a Consultation" button goes: a phone call when a number is set, otherwise the contact page. */
export const consultHref = site.phone ? `tel:${site.phone.replace(/[^\d+]/g, '')}` : '/contact';

export const mainNav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services', menu: 'services' as const },
  { label: 'Projects', href: '/projects' },
  { label: 'Products', href: '/products', menu: 'products' as const },
  { label: 'Contact', href: '/contact' },
];
