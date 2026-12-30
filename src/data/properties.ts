import { CATEGORIES, FEATURE_POOL, LOCATIONS, ROADS } from './taxonomy';
import { PROPERTY_PHOTOS } from './photoAssets';
import { seeded } from '../lib/utils';

export type Unit = 'acre' | 'sqyd';

export interface Property {
  id: string;
  numericId: number;
  name: string;
  locationKey: string;
  categoryKey: string;
  price: number; // total asking price in INR
  pricePerUnit: number; // INR per acre or per sq yd
  area: number;
  unit: Unit;
  roadFt: number;
  water: boolean;
  electricity: boolean;
  gated: boolean;
  features: string[];
  facing: string;
  soil: string;
  approvalNote: string;
  ownershipNote: string;
  headline: string;
  description: string;
  /** Stock photography srcs (self-hosted Unsplash copies); SVG scenes act as fallbacks. */
  images: string[];
  imageAlt: string[];
  fallbackImages: string[];
  listedAt: string;
  featured: boolean;
  consultant: { name: string; designation: string; phone: string; experience: string };
}

const NOUNS: Record<string, string[]> = {
  agricultural: ['Green Acres', 'Harvest Fields', 'Fertile Vale', 'Cultiva Acres', 'Monsoon Fields', 'Verdant Tract', 'Golden Furrows'],
  'farm-lands': ['Harvest Grove', 'Orchard Meadows', 'Tilled Estates', 'Sunrise Farms', 'Riverbank Farmlands', 'Canal Green', 'Bounty Acres'],
  'residential-plots': ['Open Plot Ensemble', 'Civic Plots', 'Nest Plots', 'Homestead Yards', 'Foundation Plots', 'Avenue Plots', 'Terrace Yards'],
  'plotted-developments': ['Emerald Layout', 'Ivory Enclave', 'Golden Avenues', 'Lakeview Layout', 'Regent Colony', 'Vantage Greens', 'Sovereign Plots'],
  farmhouses: ['The Cypress Estate', 'Villa Verdant', 'The Banyan House', 'Olive Court', 'The Fern Retreat', 'Palm Bluff House', 'The Marigold Villa'],
  commercial: ['Trade Gateway Parcel', 'Highway Corner Hub', 'Commerce Court Land', 'Logistics Frontage Parcel', 'Retail Crossroads Plot', 'Industrial Edge Land', 'Market Mile Parcel'],
  investment: ['Growth Corridor Parcel', 'Landbank Prime', 'Future Value Tract', 'Corridor Appreciation Land', 'Milestone Investment Parcel', 'Aspire Landbank', 'Skyline Growth Tract'],
  'weekend-estates': ['Weekend Cedar Estate', 'Mistvale Retreat', 'Lakeside Lawn Estate', 'Hammock Hills Estate', 'Slow Sunday Estate', 'Canopy Weekend Estate', 'Dawn Terrace Estate'],
};

const HEADLINES: Record<string, string> = {
  agricultural: 'Cultivable farmland with dependable water access',
  'farm-lands': 'Managed farmland estate with plantation avenues',
  'residential-plots': 'Clear residential plot in a developing corridor',
  'plotted-developments': 'Gated plotted development with civic amenities',
  farmhouses: 'Architect-designed farmhouse on landscaped grounds',
  commercial: 'High-visibility commercial parcel with highway frontage',
  investment: 'Growth-corridor parcel suited for land banking',
  'weekend-estates': 'Managed weekend estate with clubhouse privileges',
};

const SOILS = ['Red sandy loam', 'Black cotton soil', 'Red loam with gravel', 'Alluvial mixed loam', 'Laterite-rich red soil'];
const FACINGS = ['North', 'East', 'South', 'West', 'North-East', 'South-East'];
const CONSULTANTS = [
  { name: 'R. Meher', designation: 'Land Advisory Associate', phone: '+91 98••• ••012', experience: '6 yrs' },
  { name: 'S. Anand', designation: 'Farm Estates Advisor', phone: '+91 97••• ••344', experience: '8 yrs' },
  { name: 'K. Praveen', designation: 'Plotted Development Advisor', phone: '+91 90••• ••781', experience: '5 yrs' },
  { name: 'L. Farhana', designation: 'Investment Desk Associate', phone: '+91 96••• ••209', experience: '7 yrs' },
];

function pick<T>(rand: () => number, arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function pickMany<T>(rand: () => number, arr: T[], count: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(rand() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

function buildProperty(index: number): Property {
  // 8 categories x 7 listings each = 56 diverse properties, spread across 12 locations.
  const categoryIndex = Math.floor(index / 7);
  const variant = index % 7;
  const category = CATEGORIES[categoryIndex];
  const location = LOCATIONS[index % LOCATIONS.length];
  const rand = seeded(index * 2654435761 + 12345);

  let unit: Unit = 'acre';
  let area = 0;
  let pricePerUnit = 0;

  switch (category.key) {
    case 'agricultural':
      area = 3 + Math.round(rand() * 22);
      pricePerUnit = 3_500_000 + Math.round(rand() * 7_500_000);
      break;
    case 'farm-lands':
      area = 4 + Math.round(rand() * 16);
      pricePerUnit = 4_500_000 + Math.round(rand() * 8_000_000);
      break;
    case 'residential-plots':
      unit = 'sqyd';
      area = 150 + Math.round(rand() * 14) * 25;
      pricePerUnit = 16_000 + Math.round(rand() * 28) * 500;
      break;
    case 'plotted-developments':
      unit = 'sqyd';
      area = 200 + Math.round(rand() * 16) * 25;
      pricePerUnit = 29_000 + Math.round(rand() * 34) * 500;
      break;
    case 'farmhouses':
      area = 1 + Math.round(rand() * 3);
      pricePerUnit = 65_000_000 + Math.round(rand() * 90_000_000);
      break;
    case 'commercial':
      unit = 'sqyd';
      area = 500 + Math.round(rand() * 38) * 50;
      pricePerUnit = 42_000 + Math.round(rand() * 44) * 500;
      break;
    case 'investment':
      area = 5 + Math.round(rand() * 15);
      pricePerUnit = 5_000_000 + Math.round(rand() * 6_000_000);
      break;
    default: // weekend-estates
      area = 2 + Math.round(rand() * 4);
      pricePerUnit = 8_000_000 + Math.round(rand() * 7_000_000);
      break;
  }

  const water = rand() > 0.18;
  const electricity = rand() > 0.25;
  const gated = category.key === 'plotted-developments' || category.key === 'weekend-estates'
    ? true
    : rand() > 0.72;
  const roadFt = pick(rand, ROADS);
  const nouns = NOUNS[category.key];
  const name = `${nouns[variant % nouns.length]}${variant >= nouns.length ? ' ' + ['II', 'III', 'IV'][variant - nouns.length] : ''} — ${location.name}`;

  const description = [
    `This ${category.name.toLowerCase().replace(/s$/, '')} parcel sits in ${location.name}, ${location.district} district, along the ${location.blurb.toLowerCase()}`,
    `The extent is ${area.toLocaleString('en-IN')} ${unit === 'acre' ? 'acres' : 'square yards'} with ${roadFt} ft approach road, ${water ? 'reliable water access' : 'water access to be arranged by the buyer'} and ${electricity ? 'electricity availability nearby' : 'no grid connection at the boundary'}.`,
    category.key === 'farmhouses'
      ? 'The residence is planned around a courtyard with wide verandas, a private pool deck and native tree cover retained across the site.'
      : category.key === 'plotted-developments'
        ? 'The layout incorporates landscaped avenues, a central park, underground drainage and solar street lighting.'
        : category.key === 'commercial'
          ? 'The parcel offers wide frontage suitable for retail, hospitality or warehousing subject to permissions.'
          : 'The land benefits from open vistas, mature boundary planting and level terrain suited to immediate development.',
    'All figures on this page are illustrative. Ownership records, approvals and availability are not verified for this demonstration listing.',
  ].join('. ');

  const listedAt = new Date(Date.UTC(2024, 0, 8 + index * 6)).toISOString();

  // Category-matched, catalogue-unique stock photography allocated by the
  // harvest script; generated SVG scenes remain as onError fallbacks.
  const id = `LND-${String(index + 1).padStart(4, '0')}`;
  const photos = PROPERTY_PHOTOS[id] ?? [];
  const photoSrcs = photos.map((p) => p.src);
  const photoAlts = photos.map((p) => p.alt);
  while (photoSrcs.length < 2) photoSrcs.push(`/img/prop-${index + 1}-${photoSrcs.length === 0 ? 'a' : 'b'}.svg`);

  return {
    id,
    numericId: index + 1,
    name,
    locationKey: location.key,
    categoryKey: category.key,
    price: area * pricePerUnit,
    pricePerUnit,
    area,
    unit,
    roadFt,
    water,
    electricity,
    gated,
    features: pickMany(rand, FEATURE_POOL, 4 + Math.floor(rand() * 3)),
    facing: pick(rand, FACINGS),
    soil: pick(rand, SOILS),
    approvalNote: 'Layout / conversion approvals not verified (demo)',
    ownershipNote: 'Ownership documents not verified (demo)',
    headline: HEADLINES[category.key],
    description,
    images: photoSrcs,
    imageAlt: photoAlts,
    fallbackImages: [`/img/prop-${index + 1}-a.svg`, `/img/prop-${index + 1}-b.svg`],
    listedAt,
    featured: index % 5 === 0,
    consultant: CONSULTANTS[index % CONSULTANTS.length],
  };
}

export const PROPERTIES: Property[] = Array.from({ length: 56 }, (_, i) => buildProperty(i));

export const PROPERTY_BY_ID = Object.fromEntries(
  PROPERTIES.map((p) => [p.id, p])
) as Record<string, Property>;

export function getProperty(id: string): Property | undefined {
  return PROPERTY_BY_ID[id];
}

export function countByLocation(locationKey: string): number {
  return PROPERTIES.filter((p) => p.locationKey === locationKey).length;
}

export function countByCategory(categoryKey: string): number {
  return PROPERTIES.filter((p) => p.categoryKey === categoryKey).length;
}

export function byCategory(categoryKey: string): Property[] {
  return PROPERTIES.filter((p) => p.categoryKey === categoryKey);
}

export function byLocation(locationKey: string): Property[] {
  return PROPERTIES.filter((p) => p.locationKey === locationKey);
}

export function featured(): Property[] {
  return PROPERTIES.filter((p) => p.featured);
}

export function similarTo(p: Property): Property[] {
  const sameLocation = PROPERTIES.filter(
    (o) => o.id !== p.id && o.locationKey === p.locationKey
  );
  const sameCategory = PROPERTIES.filter(
    (o) => o.id !== p.id && o.categoryKey === p.categoryKey && o.locationKey !== p.locationKey
  );
  return [...sameLocation, ...sameCategory].slice(0, 4);
}

export const PRICE_BOUNDS = {
  min: Math.min(...PROPERTIES.map((p) => p.price)),
  max: Math.max(...PROPERTIES.map((p) => p.price)),
};
