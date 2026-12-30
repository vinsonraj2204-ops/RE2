import { useParams, useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { PROPERTIES, countByCategory, countByLocation } from '../data/properties';
import { CATEGORY_BY_KEY, LOCATION_BY_KEY } from '../data/taxonomy';
import { CATEGORY_PHOTO, LOCATION_PHOTO, SITE_PHOTO } from '../data/photoAssets';
import { imgFallback } from '../lib/utils';
import { PropertyExplorer } from '../components/PropertyExplorer';
import { Badge } from '../components/Primitives';
import { NotFoundPage } from './NotFound';

function CollectionHero({
  eyebrow,
  title,
  blurb,
  image,
  imageAlt,
  imageFallbackSrc,
  chips,
}: {
  eyebrow: string;
  title: string;
  blurb: string;
  image: string;
  imageAlt: string;
  imageFallbackSrc: string;
  chips: string[];
}) {
  return (
    <section className="relative overflow-hidden">
      <img
        src={image}
        alt={imageAlt}
        onError={imgFallback(imageFallbackSrc)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-land-950/90 via-land-950/70 to-land-950/40" />
      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-36 sm:px-6 sm:pt-44">
        <Badge tone="gold">{eyebrow}</Badge>
        <h1 className="font-display mt-4 max-w-3xl text-4xl font-semibold leading-tight text-ivory sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/75">{blurb}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {chips.map((c) => (
            <span
              key={c}
              className="rounded-full border border-gold-500/40 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold-300"
            >
              {c}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoryCollectionPage() {
  const { key = '' } = useParams();
  const category = CATEGORY_BY_KEY[key];
  if (!category) return <NotFoundPage />;
  const listings = PROPERTIES.filter((p) => p.categoryKey === key);
  const cover = listings[0]?.images[0] ?? '/img/prop-1-a.svg';
  const locations = [...new Set(listings.map((p) => p.locationKey))];

  return (
    <div>
      <CollectionHero
        eyebrow={`Collection · ${countByCategory(key)} demo listings`}
        title={category.name}
        blurb={category.blurb}
        image={CATEGORY_PHOTO[key]?.src ?? cover}
        imageAlt={
          CATEGORY_PHOTO[key]?.alt ??
          `${category.name} around Hyderabad — illustrative stock photography`
        }
        imageFallbackSrc={listings[0]?.fallbackImages[0] ?? '/img/prop-1-a.svg'}
        chips={[`${locations.length} locations`, `${listings.reduce((a, p) => a + p.area, 0).toLocaleString('en-IN')} total units`, 'Illustrative inventory']}
      />
      <PropertyExplorer
        key={`cat-${key}`}
        presetCategories={[key]}
        heading={`${category.name} around Hyderabad`}
        intro="Refine this collection with location, budget, land size, road access and feature filters."
      />
    </div>
  );
}

export function LocationCollectionPage() {
  const { key = '' } = useParams();
  const location = LOCATION_BY_KEY[key];
  if (!location) return <NotFoundPage />;
  const listings = PROPERTIES.filter((p) => p.locationKey === key);
  const cover = listings[0]?.images[0] ?? '/img/prop-2-a.svg';
  const categories = [...new Set(listings.map((p) => p.categoryKey))];

  return (
    <div>
      <CollectionHero
        eyebrow={`Location · ${countByLocation(key)} demo listings`}
        title={`${location.name} Land Portfolio`}
        blurb={`${location.blurb} Explore demo parcels in ${location.name}, ${location.district} district, Hyderabad.`}
        image={LOCATION_PHOTO[key]?.src ?? cover}
        imageAlt={
          LOCATION_PHOTO[key]?.alt ??
          `Illustrative regional countryside photography representing ${location.name} corridor — not an actual photograph of this location`
        }
        imageFallbackSrc={listings[0]?.fallbackImages[0] ?? '/img/prop-2-a.svg'}
        chips={[`${categories.length} categories`, `${location.district} District`, 'Illustrative regional photo']}
      />

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid gap-4 md:grid-cols-4">
          {location.landmarks.map((l) => (
            <div key={l.name} className="rounded-2xl border border-earth-200 bg-ivory p-5 shadow-card">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-600">
                Nearby
              </p>
              <p className="mt-2 text-sm font-semibold text-land-950">{l.name}</p>
              <p className="mt-1 text-xs text-earth-600">{l.distance} (approx., demo)</p>
            </div>
          ))}
        </div>
      </section>

      <PropertyExplorer
        key={`loc-${key}`}
        presetLocations={[key]}
        heading={`Properties in ${location.name}`}
        intro={`Every count below is generated live from the demo inventory for ${location.name}.`}
      />
    </div>
  );
}

export function AllLocationsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-32 sm:px-6 sm:pt-40">
      <Badge>Hyderabad corridors</Badge>
      <h1 className="font-display mt-3 text-4xl font-semibold text-land-950 sm:text-5xl">
        Explore land by location
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-earth-600">
        Twelve location collections spanning Ranga Reddy and Sangareddy districts around Hyderabad.
        Counts are computed live from the demo inventory.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Object.values(LOCATION_BY_KEY).map((l, i) => {
          const listings = PROPERTIES.filter((p) => p.locationKey === l.key);
          const cover = listings[0]?.images[0];
          return (
            <Link
              key={l.key}
              to={`/locations/${l.key}`}
              className="group overflow-hidden rounded-2xl border border-earth-200 bg-ivory shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-500/60 hover:shadow-lift"
            >
              <div className="relative aspect-[16/9] overflow-hidden shimmer">
                {cover && (
                  <img
                    src={LOCATION_PHOTO[l.key]?.src ?? cover}
                    alt={
                      LOCATION_PHOTO[l.key]?.alt ??
                      `Illustrative regional photography for the ${l.name} corridor — not an actual location photograph`
                    }
                    loading="lazy"
                    decoding="async"
                    onError={imgFallback(cover)}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <span className="absolute left-3 bottom-14 rounded-full bg-land-950/75 px-2.5 py-1 text-[0.55rem] font-medium uppercase tracking-[0.14em] text-gold-300">
                  Illustrative regional photo
                </span>
                <div className="absolute inset-0 bg-gradient-to-t from-land-950/80 to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <h2 className="font-display text-xl font-semibold text-ivory">{l.name}</h2>
                  <p className="text-[0.7rem] uppercase tracking-[0.2em] text-gold-300">
                    {l.district} District
                  </p>
                </div>
                <span className="absolute right-3 top-3 rounded-full bg-land-950/80 px-3 py-1 text-[0.65rem] font-semibold text-gold-300">
                  {listings.length} listings
                </span>
              </div>
              <div className="p-5">
                <p className="text-xs leading-relaxed text-earth-600">{l.blurb}</p>
                <p className="mt-3 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-gold-600">
                  {listings.slice(0, 3).map((p) => p.id).join(' · ') || 'Demo inventory'}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="mt-8 text-center text-[0.7rem] text-earth-400" style={{ marginTop: '2.5rem' }}>
        All location data, distances and parcel counts are illustrative demo values.
      </p>
    </div>
  );
}

export function AllPropertiesPage() {
  const [params] = useSearchParams();
  const category = params.get('category') ?? '';
  const location = params.get('location') ?? '';
  const q = params.get('q') ?? '';
  const budget = params.get('budget') ?? '';

  // Budget preset maps to the explorer’s total-price ceiling via query keyword.
  const heading =
    q
      ? `Search results for “${q}”`
      : category && CATEGORY_BY_KEY[category]
        ? CATEGORY_BY_KEY[category].name
        : location && LOCATION_BY_KEY[location]
          ? `${LOCATION_BY_KEY[location].name} properties`
          : 'All properties';

  return (
    <div>
      <section className="relative overflow-hidden bg-land-950">
        <img
          src={SITE_PHOTO.explore?.src ?? '/img/prop-5-a.svg'}
          alt="Illustrative aerial land photography for the LANDORA exploration collection"
          onError={imgFallback('/img/prop-5-a.svg')}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-36 sm:px-6 sm:pt-44">
          <Badge tone="gold">Explore</Badge>
          <h1 className="font-display mt-4 text-4xl font-semibold text-ivory sm:text-5xl">
            {heading}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/75">
            {PROPERTIES.length} demo listings across agricultural lands, farm lands, residential
            plots, plotted developments, farmhouses, commercial and investment parcels.
            {budget ? ` Budget ceiling applied: ${budget}.` : ''}
          </p>
        </div>
      </section>
      <PropertyExplorer
        key={`${category}|${location}|${q}|${budget}`}
        presetCategories={category ? [category] : []}
        presetLocations={location ? [location] : []}
        presetQuery={q}
        presetBudgetMax={budget}
        heading={heading}
        intro="Working keyword, category, location, budget, land-size, road-access and feature filters with live result counts."
      />
    </div>
  );
}
