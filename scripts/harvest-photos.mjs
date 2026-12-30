// Harvests Unsplash search results (saved locally by earlier fetches), curates
// free-licence landscape photographs per LANDORA category pool, downloads them
// into public/photos, and emits src/data/photoAssets.ts + PHOTO-CREDITS.md.
//
// Only images served from images.unsplash.com with premium/plus flags absent are
// used: those fall under the Unsplash Licence (commercial use permitted, no
// attribution required — credited here regardless).
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const PHOTOS_DIR = join(ROOT, 'public', 'photos');
mkdirSync(PHOTOS_DIR, { recursive: true });

const FETCH_DIRS = [
  'C:/Users/Vinsonraj/.kiro/sessions',
];

const QUERY_POOL = [
  [/aerial view farmland/, 'agri'],
  [/agricultural field india/, 'agri'],
  [/green farm fields countryside/, 'farm'],
  [/farm road trees countryside/, 'farm'],
  [/residential plots aerial/, 'plots'],
  [/aerial view residential neighborhood/, 'plots'],
  [/empty land plot aerial/, 'plots'],
  [/luxury villa swimming pool garden/, 'villa'],
  [/modern farmhouse exterior greenery/, 'villa'],
  [/commercial land development site/, 'commercial'],
  [/construction site aerial city/, 'commercial'],
  [/aerial highway countryside sunset/, 'investment'],
  [/countryside retreat garden estate/, 'weekend'],
  [/hyderabad india aerial/, 'regional'],
  [/indian farmland village fields/, 'regional'],
  [/drone shot green fields golden hour/, 'hero'],
];

function findFetchFiles() {
  const out = [];
  const stack = [...FETCH_DIRS];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name === 'tool-outputs') out.push(p);
        else stack.push(p);
      }
    }
  }
  return out;
}

function poolForQuery(query) {
  const q = query.toLowerCase();
  for (const [re, pool] of QUERY_POOL) if (re.test(q)) return pool;
  return null;
}

function readSavedPayloads() {
  const payloads = [];
  for (const dir of findFetchFiles()) {
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.txt')) continue;
      const path = join(dir, f);
      let text;
      try {
        text = readFileSync(path, 'utf8');
      } catch {
        continue;
      }
      const firstLine = text.slice(0, text.indexOf('\n'));
      const m = firstLine.match(/Fetched content from: (\S+)/);
      if (!m || !m[1].includes('unsplash.com/napi/search/photos')) continue;
      let query = '';
      try {
        const u = new URL(m[1]);
        query = decodeURIComponent(u.searchParams.get('query') ?? '');
      } catch {
        continue;
      }
      const pool = poolForQuery(query);
      if (!pool) continue;
      const start = text.indexOf('{"total":');
      if (start === -1) continue;
      let json;
      try {
        json = JSON.parse(text.slice(start).trim());
      } catch {
        continue;
      }
      if (Array.isArray(json?.results)) payloads.push({ pool, query, results: json.results });
    }
  }
  return payloads;
}

const pools = { agri: [], farm: [], plots: [], villa: [], commercial: [], investment: [], weekend: [], regional: [], hero: [] };
const seen = new Set();

for (const payload of readSavedPayloads()) {
  for (const r of payload.results) {
    if (seen.has(r.id)) continue;
    const raw = r.urls?.raw ?? '';
    if (r.premium || r.plus) continue;
    if (!raw.startsWith('https://images.unsplash.com/')) continue;
    if (!r.width || !r.height || r.width < 1200 || r.width <= r.height) continue;
    seen.add(r.id);
    pools[payload.pool].push({
      id: r.id,
      raw,
      alt: (r.alt_description || r.slug || 'Countryside landscape photography').slice(0, 160),
      photographer: r.user?.name ?? 'Unsplash contributor',
      username: r.user?.username ?? '',
      page: r.links?.html ?? `https://unsplash.com/photos/${r.id}`,
    });
  }
}

for (const [k, v] of Object.entries(pools)) console.log(`pool ${k}: ${v.length} usable photos`);

// ---------- allocation ----------
const CATEGORY_POOL = {
  agricultural: 'agri',
  'farm-lands': 'farm',
  'residential-plots': 'plots',
  'plotted-developments': 'plots',
  farmhouses: 'villa',
  commercial: 'commercial',
  investment: 'investment',
  'weekend-estates': 'weekend',
};
const CATEGORY_KEYS = Object.keys(CATEGORY_POOL);
const BORROW_ORDER = ['agri', 'farm', 'investment', 'regional', 'hero', 'plots', 'villa', 'weekend', 'commercial'];
const pointers = Object.fromEntries(Object.keys(pools).map((k) => [k, 0]));

function takeFrom(pool) {
  if (pointers[pool] < pools[pool].length) return pools[pool][pointers[pool]++];
  return null;
}
function borrowPhoto(preferred) {
  for (const p of [preferred, ...BORROW_ORDER]) {
    const photo = takeFrom(p);
    if (photo) return photo;
  }
  return null;
}

const propertyAssets = {}; // propertyId -> [{src, alt, fallback}]
const credits = [];

async function download(photo, fileBase) {
  const url = `${photo.raw}&w=1600&q=80&fm=jpg&fit=max`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      signal: AbortSignal.timeout(90000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get('content-type') ?? '';
    if (!type.startsWith('image/')) throw new Error(`type ${type}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 25000) throw new Error(`too small (${buf.length})`);
    const file = `${fileBase}.jpg`;
    writeFileSync(join(PHOTOS_DIR, file), buf);
    credits.push({ file: `/photos/${file}`, photographer: photo.photographer, page: photo.page, alt: photo.alt });
    return `/photos/${file}`;
  } catch (err) {
    console.warn(`download failed ${photo.id}: ${err.message}`);
    return null;
  }
}

async function mapConcurrency(items, worker, limit = 8) {
  const queue = [...items];
  const runners = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) {
      const item = queue.shift();
      await worker(item);
    }
  });
  await Promise.all(runners);
}

async function main() {
  const jobs = [];

  // Property galleries: three unique photographs per listing, allocated so that
  // no photo is reused anywhere in the product catalogue.
  for (let idx = 0; idx < 56; idx++) {
    const categoryIndex = Math.floor(idx / 7);
    const categoryKey = CATEGORY_KEYS[categoryIndex];
    const preferredPool = CATEGORY_POOL[categoryKey];
    const id = `LND-${String(idx + 1).padStart(4, '0')}`;
    const slots = [];
    for (let s = 0; s < 3; s++) {
      const photo = borrowPhoto(preferredPool);
      if (!photo) break;
      slots.push({ photo, fileBase: `prop-${idx + 1}-${s + 1}` });
    }
    propertyAssets[id] = slots;
    for (const slot of slots) jobs.push({ kind: 'property', id, slot });
  }

  // Hero slides, category banners, location imagery and page banners draw from
  // whatever each pool has left, still globally unique.
  const heroSlots = [];
  for (let i = 0; i < 5; i++) {
    const photo = borrowPhoto('hero');
    if (photo) heroSlots.push({ photo, fileBase: `hero-${i + 1}` });
  }
  heroSlots.forEach((s) => jobs.push({ kind: 'hero', slot: s }));

  const categoryBanners = {};
  for (const key of CATEGORY_KEYS) {
    const photo = borrowPhoto(CATEGORY_POOL[key]);
    if (photo) {
      categoryBanners[key] = { photo, fileBase: `banner-cat-${key}` };
      jobs.push({ kind: 'category', key, slot: categoryBanners[key] });
    }
  }

  const LOCATION_KEYS = [
    'mokila', 'shankarpally', 'chevella', 'shamshabad', 'shadnagar', 'patancheru',
    'adibatla', 'maheshwaram', 'yacharam', 'sangareddy', 'moinabad', 'kandukur',
  ];
  const locationPhotos = {};
  for (const key of LOCATION_KEYS) {
    const photo = borrowPhoto('regional');
    if (photo) {
      locationPhotos[key] = { photo, fileBase: `loc-${key}` };
      jobs.push({ kind: 'location', key, slot: locationPhotos[key] });
    }
  }

  const SITE_KEYS = ['about', 'contact', 'listing', 'explore'];
  const sitePhotos = {};
  for (const key of SITE_KEYS) {
    const photo = borrowPhoto(key === 'listing' ? 'weekend' : key === 'explore' ? 'plots' : 'agri');
    if (photo) {
      sitePhotos[key] = { photo, fileBase: `site-${key}` };
      jobs.push({ kind: 'site', key, slot: sitePhotos[key] });
    }
  }

  const results = { property: {}, hero: [], category: {}, location: {}, site: {} };

  await mapConcurrency(jobs, async (job) => {
    const local = await download(job.slot.photo, job.slot.fileBase);
    const asset = local
      ? { src: local, alt: `${job.slot.photo.alt} — illustrative stock photography (Unsplash)` }
      : null;
    if (job.kind === 'property') {
      const list = results.property[job.id] ?? (results.property[job.id] = []);
      if (asset) list.push(asset);
    } else if (job.kind === 'hero') {
      if (asset) results.hero.push(asset);
    } else if (job.kind === 'category') results.category[job.key] = asset;
    else if (job.kind === 'location') results.location[job.key] = asset;
    else results.site[job.key] = asset;
  });

  const totalDownloaded = credits.length;
  console.log(`downloaded ${totalDownloaded} photographs into public/photos`);

  // Emit typed asset module. Missing photos degrade to the generated SVG scenes.
  const moduleText = `// AUTO-GENERATED by scripts/harvest-photos.mjs — do not edit by hand.
// Photography: Unsplash (Unsplash Licence — commercial use allowed, no attribution
// required). Files are self-hosted under public/photos; SVG scene art remains the
// onError fallback for every slot.

export interface PhotoAsset {
  src: string;
  alt: string;
}

export const PROPERTY_PHOTOS: Record<string, PhotoAsset[]> = ${JSON.stringify(results.property, null, 2)};

export const HERO_SLIDES: PhotoAsset[] = ${JSON.stringify(results.hero, null, 2)};

export const CATEGORY_PHOTO: Record<string, PhotoAsset> = ${JSON.stringify(results.category, null, 2)};

export const LOCATION_PHOTO: Record<string, PhotoAsset> = ${JSON.stringify(results.location, null, 2)};

export const SITE_PHOTO: Record<string, PhotoAsset> = ${JSON.stringify(results.site, null, 2)};

export const PHOTO_CREDITS: { file: string; photographer: string; page: string; alt: string }[] = ${JSON.stringify(credits, null, 2)};
`;
  writeFileSync(join(ROOT, 'src', 'data', 'photoAssets.ts'), moduleText);

  const creditsMd = `# Photography credits

All photography bundled with this demo is from **Unsplash** and is used under the
[Unsplash Licence](https://unsplash.com/license) (free commercial use; no attribution
required — provided here as a courtesy). Images are self-hosted copies; they are
illustrative category and regional photography, **not** photographs of any actual
listed property or of the named Hyderabad locations.

| Local file | Photographer | Unsplash page | Depicts |
|---|---|---|---|
${credits.map((c) => `| ${c.file} | ${c.photographer} | ${c.page} | ${c.alt} |`).join('\n')}
`;
  writeFileSync(join(ROOT, 'PHOTO-CREDITS.md'), creditsMd);
  console.log('wrote src/data/photoAssets.ts and PHOTO-CREDITS.md');
}

await main();
