import type { PhotoKey } from './images';

export interface Service {
  slug: string;
  title: string;
  short: string;
  image: PhotoKey;
  heroImage: PhotoKey;
  intro: string;
  overview: string[];
  benefits: { title: string; text: string }[];
  applications: string[];
  gallery: { image: PhotoKey; alt: string }[];
  related: string[];
}

export const services: Service[] = [
  {
    slug: '3d-interior-design',
    title: '3D Interior Design',
    short: 'See your space before it is built — layouts, materials and lighting visualised in realistic 3D.',
    image: 'plans',
    heroImage: 'livingMirrors',
    intro: 'Concepts you can see, walk through and refine before a single panel is cut.',
    overview: [
      'Good interiors begin long before execution. Our 3D interior design service turns your requirements into a clear visual plan — from the way a room is laid out to the materials, colours and lighting that give it character.',
      'We develop the concept, plan the space, shortlist materials and present the design as realistic 3D visuals, so decisions are made with confidence and changes happen on screen rather than on site.',
    ],
    benefits: [
      { title: 'Concept development', text: 'A design direction shaped around how you live or work, your taste and your space.' },
      { title: 'Spatial planning', text: 'Furniture layouts, circulation and storage planned to make every square foot useful.' },
      { title: 'Material selection', text: 'Finishes, laminates, fabrics and hardware chosen together so the palette feels considered.' },
      { title: 'Realistic 3D presentation', text: 'Visualisations that show how the finished space is intended to look and feel.' },
    ],
    applications: ['Living rooms', 'Bedrooms', 'Modular kitchens', 'Full home interiors', 'Offices', 'Retail & commercial spaces'],
    gallery: [
      { image: 'plansTeam', alt: 'Designers reviewing interior layout drawings' },
      { image: 'livingBeige', alt: 'Bright living room with neutral furniture' },
      { image: 'bedroomDark', alt: 'Bedroom with dark panelled feature wall' },
      { image: 'kitchenDark', alt: 'Modern kitchen with dark cabinetry' },
    ],
    related: ['turnkey-projects', 'customized-furniture'],
  },
  {
    slug: 'turnkey-projects',
    title: 'Turnkey Projects',
    short: 'One team from first drawing to final finish — design, materials, execution and handover.',
    image: 'livingStair',
    heroImage: 'livingStair',
    intro: 'A single point of responsibility for your entire interior, from planning to finishing.',
    overview: [
      'A turnkey project brings design, materials, furniture and site execution under one roof. Instead of coordinating several vendors, you work with one team that carries the project from planning through to the finishing touches.',
      'Because we also supply wooden and PVC materials, furniture and hardware, selections and execution stay closely connected. Scope, schedule and budget are discussed and agreed with you for each project during consultation.',
    ],
    benefits: [
      { title: 'Planning & design coordination', text: 'Design intent, drawings and site requirements aligned before work begins.' },
      { title: 'Materials under one roof', text: 'Boards, laminates, PVC, furniture and hardware selected from a single source.' },
      { title: 'Managed execution', text: 'Site work and installation coordinated by one accountable team.' },
      { title: 'Finishing & handover', text: 'Detailing and final checks so the space is ready to use.' },
    ],
    applications: ['Apartments & villas', 'Full home interiors', 'Offices', 'Showrooms & retail', 'Clinics & studios', 'Renovations'],
    gallery: [
      { image: 'livingArch', alt: 'Double-height living room with arched windows' },
      { image: 'kitchenWood', alt: 'Kitchen with warm wood and marble finishes' },
      { image: 'officeGlass', alt: 'Office space with glass partitions' },
      { image: 'bedroomRug', alt: 'Bedroom with layered soft furnishings' },
    ],
    related: ['3d-interior-design', 'wooden-and-pvc-solutions'],
  },
  {
    slug: 'customized-furniture',
    title: 'Customized Furniture',
    short: 'Furniture made for your room, your storage needs and your style — not the other way around.',
    image: 'sideboard',
    heroImage: 'livingCozy',
    intro: 'Pieces designed around your space, in the finishes and dimensions you need.',
    overview: [
      'Ready-made furniture rarely fits a room perfectly. Customised furniture is designed around your exact space and the way you use it — from wardrobes that use every inch to a TV unit that suits the wall it lives on.',
      'Share your requirement and we will help you decide on dimensions, materials, finishes and hardware. Every piece is confirmed with you through enquiry before it is made.',
    ],
    benefits: [
      { title: 'Made to measure', text: 'Sized for your room, niches and storage requirements.' },
      { title: 'Your choice of finish', text: 'Laminates, veneers, colours and textures selected to suit the rest of the interior.' },
      { title: 'Matched hardware', text: 'Hinges, channels and handles chosen for the way each piece will be used.' },
      { title: 'One consistent look', text: 'Furniture across rooms designed to belong together.' },
    ],
    applications: ['Living rooms — TV units, sofas, display units', 'Bedrooms — beds, wardrobes, dressers', 'Kitchens — modular cabinetry & storage', 'Offices — desks, storage, reception units', 'Dining — tables, crockery units', 'Study & kids’ rooms'],
    gallery: [
      { image: 'tvUnit', alt: 'Living room with wall-mounted TV unit and storage' },
      { image: 'shelves', alt: 'Wall-mounted wooden shelving with decor' },
      { image: 'bedroomLow', alt: 'Low platform bed with upholstered headboard' },
      { image: 'deskWood', alt: 'Wooden desk and chair in a sunlit room' },
    ],
    related: ['3d-interior-design', 'hardware-materials'],
  },
  {
    slug: 'wooden-and-pvc-solutions',
    title: 'Wooden & PVC Solutions',
    short: 'Wooden and PVC materials for furniture, panelling, ceilings, doors and more — wholesale and retail.',
    image: 'livingWoodWall',
    heroImage: 'livingWoodWall',
    intro: 'The right board, panel or finish for each application — with guidance on what suits where.',
    overview: [
      'Materials decide how an interior looks on day one and how it holds up years later. We offer wooden and PVC material options for furniture, wall panelling, ceilings, doors and partitions, for both wholesale and retail customers.',
      'Wood brings warmth and a natural character to a space. PVC is a practical choice where moisture resistance and easy maintenance matter. Tell us about your application and we will help you compare suitable options.',
    ],
    benefits: [
      { title: 'Wooden options', text: 'Boards, laminates and decorative surfaces for furniture and interiors.' },
      { title: 'PVC options', text: 'Panels, boards and doors suited to kitchens, bathrooms and utility areas.' },
      { title: 'Wholesale & retail', text: 'Supply for contractors and carpenters as well as individual homeowners.' },
      { title: 'Application guidance', text: 'Help choosing a material that suits the use, location and finish you want.' },
    ],
    applications: ['Wardrobes & storage', 'Modular kitchens', 'Wall panelling', 'False ceilings', 'Doors & partitions', 'Bathroom & utility areas'],
    gallery: [
      { image: 'woodTexture', alt: 'Close-up of dark wood grain' },
      { image: 'kitchenBar', alt: 'Kitchen with wood-finish cabinetry' },
      { image: 'sideboard', alt: 'Wooden sideboard with a round mirror above' },
      { image: 'wallMinimal', alt: 'Clean white panelled wall with minimal decor' },
    ],
    related: ['hardware-materials', 'customized-furniture'],
  },
  {
    slug: 'hardware-materials',
    title: 'Hardware Materials',
    short: 'Hardware for furniture, fittings and interiors — the details that make everything work smoothly.',
    image: 'hardwareScrews',
    heroImage: 'kitchenIsland',
    intro: 'Hinges, channels, handles, locks and fittings for furniture and interior work.',
    overview: [
      'Hardware is the part of an interior you feel every day — the drawer that closes softly, the shutter that stays aligned, the handle that sits well in the hand.',
      'We supply hardware items for furniture, kitchens, wardrobes, doors and general interior work, available wholesale and retail. Send us your list or requirement and we will share available options.',
    ],
    benefits: [
      { title: 'Furniture hardware', text: 'Hinges, drawer channels and fittings for cabinets, wardrobes and kitchens.' },
      { title: 'Handles & locks', text: 'Options for doors, drawers and shutters in a range of styles.' },
      { title: 'Kitchen & wardrobe fittings', text: 'Accessories that organise storage and improve daily use.' },
      { title: 'Wholesale & retail', text: 'For carpenters, contractors and individual customers alike.' },
    ],
    applications: ['Modular kitchens', 'Wardrobes', 'Doors', 'Office furniture', 'Custom furniture', 'Repairs & upgrades'],
    gallery: [
      { image: 'hardwareTools', alt: 'Assorted hand tools and hardware' },
      { image: 'smartLock', alt: 'Door lock being operated with a smartphone' },
      { image: 'kitchenRange', alt: 'Kitchen cabinetry with metal handles' },
      { image: 'drill', alt: 'Cordless drill on a workbench' },
    ],
    related: ['wooden-and-pvc-solutions', 'customized-furniture'],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);

/** The seven service cards shown on the homepage. */
export const homeServiceCards: { title: string; text: string; image: PhotoKey; href: string }[] = [
  { title: '3D Interior Design', text: 'Concepts, layouts and finishes visualised in realistic 3D before execution.', image: 'livingMirrors', href: '/services/3d-interior-design' },
  { title: 'Turnkey Projects', text: 'Design, materials, execution and finishing handled by one team.', image: 'livingStair', href: '/services/turnkey-projects' },
  { title: 'Customized Furniture', text: 'Furniture designed for your space, storage and style.', image: 'sideboard', href: '/services/customized-furniture' },
  { title: 'Wooden Solutions', text: 'Wooden materials and surfaces for furniture and interiors.', image: 'livingWoodWall', href: '/services/wooden-and-pvc-solutions' },
  { title: 'PVC Solutions', text: 'Practical PVC panels, boards and doors for everyday spaces.', image: 'wallMinimal', href: '/services/wooden-and-pvc-solutions' },
  { title: 'Wholesale & Retail Materials', text: 'Interior materials supplied to trade and individual customers.', image: 'woodTexture', href: '/products' },
  { title: 'Hardware Items', text: 'Hinges, channels, handles, locks and fittings.', image: 'hardwareScrews', href: '/services/hardware-materials' },
];
