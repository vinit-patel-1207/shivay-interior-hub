/**
 * Representative photography (Unsplash, free licence) used until Shivay's own
 * photographs are supplied. To swap an image, replace its id here or point the
 * helper at files in /public/images.
 */
const BASE = 'https://images.unsplash.com/photo-';

export const photos = {
  heroLiving: '1618221195710-dd6b41faaea6',
  livingBeige: '1616486338812-3dadae4b4ace',
  livingGallery: '1600210492486-724fe5c67fb0',
  livingWoodWall: '1600607687939-ce8a6c25118c',
  livingMirrors: '1631679706909-1844bbd07221',
  livingPendant: '1615529182904-14819c35db37',
  livingCozy: '1616047006789-b7af5afb8c20',
  livingStair: '1600566753086-00f18fb6b3ea',
  livingArch: '1600210491892-03d54c0aaf87',
  livingGrey: '1493663284031-b7e3aefcae8e',
  livingBright: '1583847268964-b28dc8f51f92',
  livingLamp: '1524758631624-e2822e304c36',
  livingShelves: '1598928506311-c55ded91a20c',
  tvUnit: '1600121848594-d8644e57abab',
  console: '1618219908412-a29a1bb7b86e',
  bedroomDark: '1616594039964-ae9021a400a0',
  bedroomClassic: '1505693416388-ac5ce068fe85',
  bedroomSoft: '1522771739844-6a9f6d5f14af',
  bedroomOrange: '1540518614846-7eded433c457',
  bedroomWhite: '1595526114035-0d45ed16cfbf',
  bedroomRug: '1560185893-a55cbc8c57e8',
  bedroomGrey: '1600607687644-c7171b42498f',
  bedroomLow: '1586105251261-72a756497a11',
  kitchenDark: '1600489000022-c2086d79f9d4',
  kitchenWhite: '1484154218962-a197022b5858',
  kitchenIsland: '1541123437800-1bb1317badc2',
  kitchenGreen: '1565538810643-b5bdb714032a',
  kitchenBright: '1565183928294-7063f23ce0f8',
  kitchenRange: '1556912173-3bb406ef7e77',
  kitchenWood: '1588854337236-6889d631faa8',
  kitchenBar: '1622372738946-62e02505feb3',
  officeOpen: '1497366216548-37526070297c',
  officeGlass: '1497366811353-6870744d04b2',
  officeCorridor: '1497366754035-f200968a6e72',
  officeBright: '1604328698692-f76ea9498e76',
  officeLoft: '1556761175-4b46a572b786',
  officeLounge: '1538688525198-9b88f6f53126',
  studyGreen: '1600494603989-9650cf6ddd3d',
  diningGreen: '1617806118233-18e1de247200',
  diningOpen: '1604014237800-1c9102c219da',
  deskWood: '1611269154421-4e27233ac5c7',
  sofaGreen: '1555041469-a586c61ea9bc',
  chairYellow: '1586023492125-27b2c045efd7',
  chairWhite: '1567538096630-e0c55bd6374c',
  sofaOrange: '1549187774-b4e9b0445b41',
  sideboard: '1556020685-ae41abfc9365',
  shelves: '1594026112284-02bb6f3352fe',
  wallShelves: '1513519245088-0e12902e5a38',
  woodTexture: '1546484396-fb3fc6f95f98',
  carpenter: '1558618666-fcd25c85cd64',
  wallMinimal: '1533090161767-e6ffed986c88',
  whiteRoom: '1519710164239-da123dc03ef4',
  bathGlass: '1600566752355-35792bedcfea',
  hardwareScrews: '1581783898377-1c85bf937427',
  hardwareTools: '1530124566582-a618bc2615dc',
  drill: '1504148455328-c376907d081c',
  smartLock: '1558002038-1055907df827',
  plans: '1503387762-592deb58ef4e',
  plansTeam: '1581092160562-40aa08e78837',
} as const;

export type PhotoKey = keyof typeof photos;

export function photoUrl(key: PhotoKey, width: number, height?: number, quality = 72): string {
  const h = height ? `&h=${Math.round(height)}` : '';
  return `${BASE}${photos[key]}?auto=format&fit=crop&w=${Math.round(width)}${h}&q=${quality}`;
}

export function photoSrcset(key: PhotoKey, widths: number[], ratio?: number): string {
  return widths
    .map((w) => `${photoUrl(key, w, ratio ? w / ratio : undefined)} ${w}w`)
    .join(', ');
}
