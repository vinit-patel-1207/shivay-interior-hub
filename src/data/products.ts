import type { PhotoKey } from './images';

export interface ProductCategory {
  slug: string;
  title: string;
  short: string;
  intro: string;
  image: PhotoKey;
}

export interface Product {
  id: string;
  name: string;
  category: string; // category slug
  description: string;
  image: PhotoKey;
  /** Optional details — only add what the business has confirmed. */
  material?: string;
  finish?: string;
  /** Leave undefined to show "Enquire for Price". Example: { amount: 1250, currency: 'INR', unit: 'per sheet' } */
  price?: { amount: number; currency: string; unit?: string };
}

export const productCategories: ProductCategory[] = [
  {
    slug: 'wooden-materials',
    title: 'Wooden Materials',
    short: 'Boards, laminates and decorative wooden surfaces.',
    intro: 'Wooden materials for furniture, panelling and interior work — available wholesale and retail.',
    image: 'woodTexture',
  },
  {
    slug: 'pvc-materials',
    title: 'PVC Materials',
    short: 'Panels, boards and doors that are easy to maintain.',
    intro: 'PVC materials for walls, ceilings, doors and furniture where low maintenance matters.',
    image: 'wallMinimal',
  },
  {
    slug: 'furniture',
    title: 'Furniture',
    short: 'Ready and made-to-order furniture for every room.',
    intro: 'Furniture for living rooms, bedrooms, dining and offices — including made-to-order pieces.',
    image: 'sofaOrange',
  },
  {
    slug: 'hardware',
    title: 'Hardware Items',
    short: 'Hinges, channels, handles, locks and fittings.',
    intro: 'Hardware for furniture, kitchens, wardrobes and doors — available wholesale and retail.',
    image: 'hardwareScrews',
  },
];

/**
 * Sample catalogue — product TYPES only, with no prices, brands, sizes or stock
 * claims. Replace with the actual catalogue (and real photographs) when supplied.
 */
export const products: Product[] = [
  // Wooden
  { id: 'plywood', name: 'Plywood', category: 'wooden-materials', image: 'shelves', description: 'Plywood sheets for furniture, cabinetry and general interior work. Ask us about available grades and thicknesses.' },
  { id: 'block-board', name: 'Block Board', category: 'wooden-materials', image: 'deskWood', description: 'Block boards commonly used for shelves, doors and long panels.' },
  { id: 'mdf-board', name: 'MDF Board', category: 'wooden-materials', image: 'wallShelves', description: 'Smooth, uniform boards suited to painted finishes and routed designs.' },
  { id: 'laminates', name: 'Decorative Laminates', category: 'wooden-materials', image: 'kitchenBar', description: 'Laminates in a range of colours, wood grains and textures for furniture surfaces.' },
  { id: 'veneers', name: 'Wood Veneers', category: 'wooden-materials', image: 'woodTexture', description: 'Natural wood veneers for a rich, premium surface finish.' },
  { id: 'wall-panelling', name: 'Wooden Wall Panelling', category: 'wooden-materials', image: 'livingWoodWall', description: 'Panels and louvers that add warmth and texture to feature walls.' },

  // PVC
  { id: 'pvc-wall-panels', name: 'PVC Wall Panels', category: 'pvc-materials', image: 'wallMinimal', description: 'Wall panels that are easy to clean and quick to install.' },
  { id: 'pvc-ceiling-panels', name: 'PVC Ceiling Panels', category: 'pvc-materials', image: 'whiteRoom', description: 'Lightweight ceiling panels for homes and commercial spaces.' },
  { id: 'pvc-doors', name: 'PVC Doors', category: 'pvc-materials', image: 'bathGlass', description: 'Doors suited to bathrooms and utility areas where moisture is a concern.' },
  { id: 'pvc-boards', name: 'PVC Foam Boards', category: 'pvc-materials', image: 'kitchenWhite', description: 'Boards used for kitchen and bathroom cabinetry and other moisture-prone applications.' },
  { id: 'pvc-laminates', name: 'PVC Laminates & Edge Bands', category: 'pvc-materials', image: 'kitchenBright', description: 'Flexible laminates and edge bands for neat, finished furniture edges and surfaces.' },

  // Furniture
  { id: 'sofas', name: 'Sofas & Seating', category: 'furniture', image: 'sofaOrange', description: 'Sofas and lounge seating for living rooms and reception areas.' },
  { id: 'beds', name: 'Beds', category: 'furniture', image: 'bedroomLow', description: 'Beds with headboard and storage options to suit your bedroom.' },
  { id: 'wardrobes', name: 'Wardrobes', category: 'furniture', image: 'bedroomGrey', description: 'Hinged and sliding wardrobes planned around your storage needs.' },
  { id: 'tv-units', name: 'TV & Display Units', category: 'furniture', image: 'tvUnit', description: 'Wall-mounted and floor-standing units for living rooms.' },
  { id: 'dining', name: 'Dining Sets', category: 'furniture', image: 'diningGreen', description: 'Dining tables and chairs for family meals and entertaining.' },
  { id: 'office-furniture', name: 'Office Furniture', category: 'furniture', image: 'officeBright', description: 'Desks, storage and seating for home offices and workplaces.' },
  { id: 'accent-chairs', name: 'Accent Chairs', category: 'furniture', image: 'chairYellow', description: 'Statement chairs that complete a corner or reading nook.' },

  // Hardware
  { id: 'hinges', name: 'Hinges', category: 'hardware', image: 'hardwareScrews', description: 'Hinges for cabinet shutters, wardrobes and doors.' },
  { id: 'drawer-channels', name: 'Drawer Channels', category: 'hardware', image: 'kitchenIsland', description: 'Drawer slides and channels for kitchens, wardrobes and office furniture.' },
  { id: 'handles', name: 'Handles & Knobs', category: 'hardware', image: 'kitchenRange', description: 'Handles and knobs for cabinets, drawers and doors in a range of styles.' },
  { id: 'locks', name: 'Locks', category: 'hardware', image: 'smartLock', description: 'Locks for doors, drawers and furniture.' },
  { id: 'kitchen-fittings', name: 'Kitchen Fittings', category: 'hardware', image: 'kitchenGreen', description: 'Baskets, organisers and accessories for modular kitchens.' },
  { id: 'fasteners', name: 'Fasteners & Fixings', category: 'hardware', image: 'hardwareTools', description: 'Screws, connectors and general fixings for furniture and interior work.' },
];

export const getCategory = (slug: string) => productCategories.find((c) => c.slug === slug);

export function formatPrice(p?: Product['price']): string {
  if (!p) return 'Enquire for Price';
  const amount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: p.currency, maximumFractionDigits: 0 }).format(p.amount);
  return p.unit ? `${amount} ${p.unit}` : amount;
}
