import type { PhotoKey } from './images';

export const projectCategories = [
  'Living Room',
  'Bedroom',
  'Modular Kitchen',
  'Full Home Interiors',
  'Commercial Interiors',
  'Office Spaces',
] as const;

export type ProjectCategory = (typeof projectCategories)[number];

export interface GalleryItem {
  title: string;
  category: ProjectCategory;
  image: PhotoKey;
  alt: string;
  /** width / height of the crop used in the gallery */
  ratio: number;
  /**
   * false = representative design inspiration (stock imagery).
   * Set to true ONLY for genuine Shivay Interior Hub project photographs.
   */
  actual: boolean;
}

/**
 * Representative imagery only. Replace with real project photographs and set
 * `actual: true` — the "Design inspiration" labels then disappear automatically.
 */
export const gallery: GalleryItem[] = [
  { title: 'Warm Neutral Living', category: 'Living Room', image: 'heroLiving', alt: 'Spacious living room in warm neutral tones with a low sofa', ratio: 1.5, actual: false },
  { title: 'Panelled Bedroom', category: 'Bedroom', image: 'bedroomDark', alt: 'Bedroom with a dark panelled feature wall and upholstered bed', ratio: 0.8, actual: false },
  { title: 'Monochrome Kitchen', category: 'Modular Kitchen', image: 'kitchenDark', alt: 'Modular kitchen with dark lower cabinets and open shelving', ratio: 1.25, actual: false },
  { title: 'Soft Minimal Lounge', category: 'Living Room', image: 'livingMirrors', alt: 'Minimal lounge with curved seating and round mirrors', ratio: 1.25, actual: false },
  { title: 'Glass-Front Workspace', category: 'Office Spaces', image: 'officeGlass', alt: 'Office meeting area enclosed by glass partitions', ratio: 1.5, actual: false },
  { title: 'Double-Height Residence', category: 'Full Home Interiors', image: 'livingStair', alt: 'Open-plan home with staircase and double-height living area', ratio: 0.8, actual: false },
  { title: 'Wood & Marble Kitchen', category: 'Modular Kitchen', image: 'kitchenWood', alt: 'Kitchen combining wood cabinetry with a marble island', ratio: 0.8, actual: false },
  { title: 'Calm Master Bedroom', category: 'Bedroom', image: 'bedroomSoft', alt: 'Calm bedroom with layered bedding and soft lighting', ratio: 1.5, actual: false },
  { title: 'Reception Lounge', category: 'Commercial Interiors', image: 'officeLounge', alt: 'Lounge seating area with exposed brick wall', ratio: 1.25, actual: false },
  { title: 'Arched Family Room', category: 'Full Home Interiors', image: 'livingArch', alt: 'Family room with arched windows and neutral seating', ratio: 1.5, actual: false },
  { title: 'Open Studio Office', category: 'Office Spaces', image: 'officeLoft', alt: 'Open-plan studio office with timber ceiling', ratio: 1.25, actual: false },
  { title: 'Feature-Wall Living', category: 'Living Room', image: 'livingWoodWall', alt: 'Living room with wooden feature wall and built-in media unit', ratio: 0.8, actual: false },
  { title: 'Bright Island Kitchen', category: 'Modular Kitchen', image: 'kitchenBright', alt: 'Bright kitchen with island and pendant lighting', ratio: 1.5, actual: false },
  { title: 'Corridor & Partitions', category: 'Commercial Interiors', image: 'officeCorridor', alt: 'Commercial corridor with black-framed glass partitions', ratio: 0.8, actual: false },
  { title: 'Platform Bedroom', category: 'Bedroom', image: 'bedroomLow', alt: 'Bedroom with low platform bed and mustard accents', ratio: 1.25, actual: false },
  { title: 'Open Dining & Living', category: 'Full Home Interiors', image: 'diningOpen', alt: 'Open dining and living space with dark ceiling', ratio: 1.5, actual: false },
  { title: 'Collaborative Workspace', category: 'Office Spaces', image: 'officeBright', alt: 'Bright collaborative workspace with plants', ratio: 1.25, actual: false },
  { title: 'Cosy Corner Seating', category: 'Living Room', image: 'livingCozy', alt: 'Cosy living room corner with tan sofa and plants', ratio: 1.25, actual: false },
];

export const hasDemoImagery = gallery.some((g) => !g.actual);
