export interface CategoryDef {
  key: string;
  name: string;
  short: string;
  blurb: string;
}

export interface LocationDef {
  key: string;
  name: string;
  district: string;
  blurb: string;
  /** Approximate offsets in degrees around Hyderabad (17.38 N, 78.48 E) for the 3D globe. */
  latOffset: number;
  lonOffset: number;
  landmarks: Array<{ name: string; distance: string }>;
}

export const CATEGORIES: CategoryDef[] = [
  {
    key: 'agricultural',
    name: 'Agricultural Lands',
    short: 'Agri Lands',
    blurb: 'Fertile, cultivable parcels with red and black cotton soils suited for seasonal cropping.',
  },
  {
    key: 'farm-lands',
    name: 'Farm Lands',
    short: 'Farm Lands',
    blurb: 'Managed farmland estates with borewell support, fencing and avenue plantations.',
  },
  {
    key: 'residential-plots',
    name: 'Residential Open Plots',
    short: 'Open Plots',
    blurb: 'Clear-title open plots in developing residential corridors around the city.',
  },
  {
    key: 'plotted-developments',
    name: 'Premium Plotted Developments',
    short: 'Plotted Dev',
    blurb: 'Gated plotted layouts with avenues, parks, underground drainage and street lighting.',
  },
  {
    key: 'farmhouses',
    name: 'Luxury Farmhouses',
    short: 'Farmhouses',
    blurb: 'Architect-designed weekend farmhouses with landscaped gardens and private water bodies.',
  },
  {
    key: 'commercial',
    name: 'Commercial Lands',
    short: 'Commercial',
    blurb: 'Highway-frontage and corner parcels suited for retail, hospitality and warehousing.',
  },
  {
    key: 'investment',
    name: 'Investment Lands',
    short: 'Investment',
    blurb: 'Growth-corridor land banking parcels near expressways and industrial clusters.',
  },
  {
    key: 'weekend-estates',
    name: 'Weekend Farm Estates',
    short: 'Weekend Estates',
    blurb: 'Curated weekend estate parcels with clubhouse access and managed plantation.',
  },
];

export const LOCATIONS: LocationDef[] = [
  {
    key: 'mokila',
    name: 'Mokila',
    district: 'Ranga Reddy',
    blurb: 'Villa and plotted development belt on the Outer Ring Road western arc.',
    latOffset: 0.22,
    lonOffset: -0.28,
    landmarks: [
      { name: 'ORR Mokila Exit', distance: '2.5 km' },
      { name: 'Financial District', distance: '22 km' },
      { name: 'Sunrise International School', distance: '4 km' },
      { name: 'Shankarpally Railway Station', distance: '9 km' },
    ],
  },
  {
    key: 'shankarpally',
    name: 'Shankarpally',
    district: 'Ranga Reddy',
    blurb: 'Countryside mandal popular for farm estates and boarding schools.',
    latOffset: 0.34,
    lonOffset: -0.44,
    landmarks: [
      { name: 'Shankarpally Railway Station', distance: '3 km' },
      { name: 'National Highway 65', distance: '12 km' },
      { name: 'Rockwell International School', distance: '6 km' },
      { name: 'Himayat Sagar Lake', distance: '18 km' },
    ],
  },
  {
    key: 'chevella',
    name: 'Chevella',
    district: 'Ranga Reddy',
    blurb: 'Open agri belt on the Hyderabad–Chevella state highway.',
    latOffset: 0.1,
    lonOffset: -0.72,
    landmarks: [
      { name: 'Chevella Bus Stand', distance: '2 km' },
      { name: 'Chevella Mandal Office', distance: '1.5 km' },
      { name: 'Kammadanam Lake', distance: '7 km' },
      { name: 'NH 163', distance: '6 km' },
    ],
  },
  {
    key: 'shamshabad',
    name: 'Shamshabad',
    district: 'Ranga Reddy',
    blurb: 'Airport corridor with logistics and hospitality land potential.',
    latOffset: -0.22,
    lonOffset: -0.18,
    landmarks: [
      { name: 'Rajiv Gandhi International Airport', distance: '8 km' },
      { name: 'ORR Shamshabad Junction', distance: '5 km' },
      { name: 'Aerospace SEZ', distance: '11 km' },
      { name: 'Kandukur Road', distance: '3 km' },
    ],
  },
  {
    key: 'shadnagar',
    name: 'Shadnagar',
    district: 'Ranga Reddy',
    blurb: 'NH-44 growth town with plotted development momentum.',
    latOffset: -0.52,
    lonOffset: -0.4,
    landmarks: [
      { name: 'NH-44 Shadnagar Junction', distance: '2 km' },
      { name: 'Shadnagar Railway Station', distance: '3 km' },
      { name: 'Proddatur Industrial Area', distance: '9 km' },
      { name: 'Amazon Fulfilment Centre', distance: '7 km' },
    ],
  },
  {
    key: 'patancheru',
    name: 'Patancheru',
    district: 'Sangareddy',
    blurb: 'Industrial-west corridor with warehousing and workforce housing demand.',
    latOffset: 0.42,
    lonOffset: -0.5,
    landmarks: [
      { name: 'Patancheru Bus Terminal', distance: '2 km' },
      { name: 'BHEL Township', distance: '10 km' },
      { name: 'NH-65', distance: '3 km' },
      { name: 'Cheruvu Lake Park', distance: '5 km' },
    ],
  },
  {
    key: 'adibatla',
    name: 'Adibatla',
    district: 'Ranga Reddy',
    blurb: 'IT and aerospace SEZ corridor on the city’s southeast arc.',
    latOffset: -0.14,
    lonOffset: 0.38,
    landmarks: [
      { name: 'TCS Adibatla Campus', distance: '4 km' },
      { name: 'Aerospace Park', distance: '6 km' },
      { name: 'ORR Adibatla Exit', distance: '5 km' },
      { name: 'Raviryal Village Market', distance: '3 km' },
    ],
  },
  {
    key: 'maheshwaram',
    name: 'Maheshwaram',
    district: 'Ranga Reddy',
    blurb: 'Temple-town belt between the ORR and Srisailam highway.',
    latOffset: -0.24,
    lonOffset: 0.24,
    landmarks: [
      { name: 'Maheshwaram Temple', distance: '1.5 km' },
      { name: 'Srisailam Highway', distance: '4 km' },
      { name: 'Electronic City Annexe', distance: '12 km' },
      { name: 'Kandukur Crossroad', distance: '8 km' },
    ],
  },
  {
    key: 'yacharam',
    name: 'Yacharam',
    district: 'Ranga Reddy',
    blurb: 'Quiet agri mandal with canal-fed farmland parcels.',
    latOffset: -0.32,
    lonOffset: 0.62,
    landmarks: [
      { name: 'Yacharam Mandal Centre', distance: '2 km' },
      { name: 'Nagarjuna Sagar Canal', distance: '5 km' },
      { name: 'IBP Golf Avenue Road', distance: '14 km' },
      { name: 'Raviryala Lake', distance: '10 km' },
    ],
  },
  {
    key: 'sangareddy',
    name: 'Sangareddy',
    district: 'Sangareddy',
    blurb: 'District headquarters with educational and pharma corridor spillover.',
    latOffset: 0.56,
    lonOffset: -0.86,
    landmarks: [
      { name: 'Sangareddy Collectorate', distance: '3 km' },
      { name: 'IIT Hyderabad (Kandi)', distance: '14 km' },
      { name: 'NH-65', distance: '2 km' },
      { name: 'Manjeera Reservoir', distance: '16 km' },
    ],
  },
  {
    key: 'moinabad',
    name: 'Moinabad',
    district: 'Ranga Reddy',
    blurb: 'Cooler plateau fringe favoured for weekend farmhouses.',
    latOffset: 0.18,
    lonOffset: -0.12,
    landmarks: [
      { name: 'Chevella Road', distance: '1 km' },
      { name: 'Mrugavani National Park', distance: '12 km' },
      { name: 'Osman Sagar Backwaters', distance: '14 km' },
      { name: 'Moinabad Mandal Office', distance: '2 km' },
    ],
  },
  {
    key: 'kandukur',
    name: 'Kandukur',
    district: 'Ranga Reddy',
    blurb: 'Southeast plateau with large contiguous land parcels.',
    latOffset: -0.3,
    lonOffset: 0.46,
    landmarks: [
      { name: 'Kandukur Bus Stop', distance: '1.5 km' },
      { name: 'Srisailam Highway', distance: '9 km' },
      { name: 'Muchchingla Lake', distance: '6 km' },
      { name: 'Maheshwaram Railway Halt', distance: '11 km' },
    ],
  },
];

export const CATEGORY_BY_KEY = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c])
) as Record<string, CategoryDef>;

export const LOCATION_BY_KEY = Object.fromEntries(
  LOCATIONS.map((l) => [l.key, l])
) as Record<string, LocationDef>;

export const FEATURE_POOL = [
  'Borewell',
  'Open Well',
  'Chain-link Fencing',
  'Avenue Plantation',
  'Fruit-bearing Trees',
  'Lake Facing',
  'Highway Frontage',
  'Corner Parcel',
  'Compound Wall',
  'Solar Street Lights',
  'Rainwater Harvesting',
  'Landscaped Park',
  'Children’s Play Area',
  'Jogging Track',
  'Clubhouse Access',
  '24x7 Security',
  'Underground Drainage',
  'Overhead Water Tank',
];

export const ROADS = [20, 24, 30, 33, 40, 60];
