import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PROPERTIES, type Property } from '../data/properties';
import { CATEGORIES, FEATURE_POOL, LOCATIONS } from '../data/taxonomy';
import { cn, formatPrice } from '../lib/utils';
import { PropertyCard } from './PropertyCard';
import { Badge } from './Primitives';
import { IconClose } from './Icons';

export type SortKey =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'area-desc';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured first' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'newest', label: 'Newest listings' },
  { key: 'area-desc', label: 'Largest land area' },
];

interface FilterState {
  locations: string[];
  categories: string[];
  budgetMin: string;
  budgetMax: string;
  areaMin: string;
  areaMax: string;
  unit: 'all' | 'acre' | 'sqyd';
  roadMin: string;
  water: boolean;
  electricity: boolean;
  gated: boolean;
  features: string[];
  q: string;
}

function toggleIn(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function matchesFilters(p: Property, f: FilterState): boolean {
  if (f.locations.length && !f.locations.includes(p.locationKey)) return false;
  if (f.categories.length && !f.categories.includes(p.categoryKey)) return false;
  const min = Number(f.budgetMin) || 0;
  const max = Number(f.budgetMax) || Infinity;
  if (p.price < min || p.price > max) return false;
  const aMin = Number(f.areaMin) || 0;
  const aMax = Number(f.areaMax) || Infinity;
  if (p.area < aMin || p.area > aMax) return false;
  if (f.unit !== 'all' && p.unit !== f.unit) return false;
  if (f.roadMin && p.roadFt < Number(f.roadMin)) return false;
  if (f.water && !p.water) return false;
  if (f.electricity && !p.electricity) return false;
  if (f.gated && !p.gated) return false;
  if (f.features.length && !f.features.every((x) => p.features.includes(x))) return false;
  const q = f.q.trim().toLowerCase();
  if (q) {
    const locationName = LOCATIONS.find((l) => l.key === p.locationKey)?.name.toLowerCase() ?? '';
    const categoryName = CATEGORIES.find((c) => c.key === p.categoryKey)?.name.toLowerCase() ?? '';
    const haystack = `${p.name} ${p.id} ${locationName} ${categoryName} ${p.headline}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

export function PropertyExplorer({
  presetCategories = [],
  presetLocations = [],
  presetQuery = '',
  presetBudgetMax = '',
  heading,
  intro,
}: {
  presetCategories?: string[];
  presetLocations?: string[];
  presetQuery?: string;
  presetBudgetMax?: string;
  heading: string;
  intro?: string;
}) {
  const [, setParams] = useSearchParams();
  const [filters, setFilters] = useState<FilterState>({
    locations: presetLocations,
    categories: presetCategories,
    budgetMin: '',
    budgetMax: presetBudgetMax,
    areaMin: '',
    areaMax: '',
    unit: 'all',
    roadMin: '',
    water: false,
    electricity: false,
    gated: false,
    features: [],
    q: presetQuery,
  });
  const [sort, setSort] = useState<SortKey>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const set = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
    setFilters((f) => ({ ...f, [key]: value }));

  const results = useMemo(() => {
    const filtered = PROPERTIES.filter((p) => matchesFilters(p, filters));
    switch (sort) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        filtered.sort((a, b) => b.listedAt.localeCompare(a.listedAt));
        break;
      case 'area-desc':
        filtered.sort((a, b) => b.area - a.area);
        break;
      default:
        filtered.sort((a, b) => Number(b.featured) - Number(a.featured) || a.numericId - b.numericId);
    }
    return filtered;
  }, [filters, sort]);

  const activeChips: { label: string; clear: () => void }[] = [];
  if (filters.q.trim())
    activeChips.push({ label: `“${filters.q.trim()}”`, clear: () => set('q', '') });
  filters.categories.forEach((c) =>
    activeChips.push({
      label: CATEGORIES.find((x) => x.key === c)?.name ?? c,
      clear: () => set('categories', filters.categories.filter((x) => x !== c)),
    })
  );
  filters.locations.forEach((l) =>
    activeChips.push({
      label: LOCATIONS.find((x) => x.key === l)?.name ?? l,
      clear: () => set('locations', filters.locations.filter((x) => x !== l)),
    })
  );
  if (filters.budgetMin)
    activeChips.push({ label: `Min ${formatPrice(Number(filters.budgetMin))}`, clear: () => set('budgetMin', '') });
  if (filters.budgetMax)
    activeChips.push({ label: `Max ${formatPrice(Number(filters.budgetMax))}`, clear: () => set('budgetMax', '') });
  if (filters.areaMin)
    activeChips.push({ label: `Area ≥ ${filters.areaMin}`, clear: () => set('areaMin', '') });
  if (filters.areaMax)
    activeChips.push({ label: `Area ≤ ${filters.areaMax}`, clear: () => set('areaMax', '') });
  if (filters.unit !== 'all')
    activeChips.push({
      label: filters.unit === 'acre' ? 'Acres only' : 'Sq yards only',
      clear: () => set('unit', 'all'),
    });
  if (filters.roadMin)
    activeChips.push({ label: `Road ≥ ${filters.roadMin} ft`, clear: () => set('roadMin', '') });
  if (filters.water) activeChips.push({ label: 'Water available', clear: () => set('water', false) });
  if (filters.electricity)
    activeChips.push({ label: 'Electricity', clear: () => set('electricity', false) });
  if (filters.gated) activeChips.push({ label: 'Gated', clear: () => set('gated', false) });
  filters.features.forEach((ft) =>
    activeChips.push({
      label: ft,
      clear: () => set('features', filters.features.filter((x) => x !== ft)),
    })
  );

  const clearAll = () =>
    setFilters({
      locations: [],
      categories: [],
      budgetMin: '',
      budgetMax: '',
      areaMin: '',
      areaMax: '',
      unit: 'all',
      roadMin: '',
      water: false,
      electricity: false,
      gated: false,
      features: [],
      q: '',
    });

  // Keep the address bar shareable for the core preset filters.
  const syncUrl = () => {
    const params = new URLSearchParams();
    filters.categories.slice(0, 1).forEach((c) => params.set('category', c));
    filters.locations.slice(0, 1).forEach((l) => params.set('location', l));
    if (filters.q.trim()) params.set('q', filters.q.trim());
    setParams(params, { replace: true });
  };

  const filterPanel = (
    <div className="space-y-7">
      <FilterBlock title="Keyword">
        <input
          value={filters.q}
          onChange={(e) => set('q', e.target.value)}
          placeholder="Name, ID or location"
          className="input"
          aria-label="Keyword search"
        />
      </FilterBlock>

      <FilterBlock title="Category">
        <div className="space-y-1.5">
          {CATEGORIES.map((c) => (
            <CheckRow
              key={c.key}
              label={`${c.name} (${PROPERTIES.filter((p) => p.categoryKey === c.key).length})`}
              checked={filters.categories.includes(c.key)}
              onChange={() => set('categories', toggleIn(filters.categories, c.key))}
            />
          ))}
        </div>
      </FilterBlock>

      <FilterBlock title="Location">
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
          {LOCATIONS.map((l) => (
            <CheckRow
              key={l.key}
              label={`${l.name} (${PROPERTIES.filter((p) => p.locationKey === l.key).length})`}
              checked={filters.locations.includes(l.key)}
              onChange={() => set('locations', toggleIn(filters.locations, l.key))}
            />
          ))}
        </div>
      </FilterBlock>

      <FilterBlock title="Budget (total price)">
        <div className="grid grid-cols-2 gap-3">
          <select
            className="input"
            aria-label="Minimum budget"
            value={filters.budgetMin}
            onChange={(e) => set('budgetMin', e.target.value)}
          >
            <option value="">No min</option>
            {BUDGET_STEPS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
          <select
            className="input"
            aria-label="Maximum budget"
            value={filters.budgetMax}
            onChange={(e) => set('budgetMax', e.target.value)}
          >
            <option value="">No max</option>
            {BUDGET_STEPS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </FilterBlock>

      <FilterBlock title="Land size">
        <div className="grid grid-cols-2 gap-3">
          <input
            className="input"
            inputMode="numeric"
            placeholder="Min area"
            aria-label="Minimum area"
            value={filters.areaMin}
            onChange={(e) => set('areaMin', e.target.value.replace(/\D/g, ''))}
          />
          <input
            className="input"
            inputMode="numeric"
            placeholder="Max area"
            aria-label="Maximum area"
            value={filters.areaMax}
            onChange={(e) => set('areaMax', e.target.value.replace(/\D/g, ''))}
          />
        </div>
        <div className="mt-3 flex gap-2">
          {(['all', 'acre', 'sqyd'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => set('unit', u)}
              className={cn(
                'rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition-colors',
                filters.unit === u
                  ? 'bg-land-900 text-ivory'
                  : 'border border-earth-200 text-earth-600 hover:border-land-900'
              )}
            >
              {u === 'all' ? 'Any unit' : u === 'acre' ? 'Acres' : 'Sq yards'}
            </button>
          ))}
        </div>
      </FilterBlock>

      <FilterBlock title="Road access">
        <select
          className="input"
          aria-label="Minimum road width"
          value={filters.roadMin}
          onChange={(e) => set('roadMin', e.target.value)}
        >
          <option value="">Any width</option>
          {[20, 24, 30, 40, 60].map((r) => (
            <option key={r} value={r}>
              {r} ft or wider
            </option>
          ))}
        </select>
      </FilterBlock>

      <FilterBlock title="Essentials">
        <div className="space-y-1.5">
          <CheckRow label="Water availability" checked={filters.water} onChange={() => set('water', !filters.water)} />
          <CheckRow label="Electricity" checked={filters.electricity} onChange={() => set('electricity', !filters.electricity)} />
          <CheckRow label="Gated community" checked={filters.gated} onChange={() => set('gated', !filters.gated)} />
        </div>
      </FilterBlock>

      <FilterBlock title="Property features">
        <div className="flex flex-wrap gap-1.5">
          {FEATURE_POOL.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => set('features', toggleIn(filters.features, f))}
              className={cn(
                'rounded-full border px-3 py-1 text-[0.68rem] font-medium transition-colors',
                filters.features.includes(f)
                  ? 'border-gold-500 bg-gold-500/15 text-gold-600'
                  : 'border-earth-200 text-earth-600 hover:border-land-900'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </FilterBlock>

      <button
        type="button"
        onClick={() => {
          clearAll();
          setParams(new URLSearchParams(), { replace: true });
        }}
        className="w-full rounded-full border border-land-900/25 py-2.5 text-xs font-semibold tracking-wide text-land-900 transition hover:bg-land-900 hover:text-ivory"
      >
        Clear all filters
      </button>
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge>Curated inventory</Badge>
          <h1 className="font-display mt-3 text-3xl font-semibold text-land-950 sm:text-4xl">
            {heading}
          </h1>
          {intro && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-earth-600">{intro}</p>}
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth-600">
          {results.length} {results.length === 1 ? 'property' : 'properties'}
        </p>
      </div>

      {activeChips.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {activeChips.map((chip, i) => (
            <button
              key={`${chip.label}-${i}`}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 rounded-full bg-land-900 px-3 py-1.5 text-[0.7rem] font-medium text-ivory transition hover:bg-land-700"
            >
              {chip.label}
              <IconClose className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-gold-600 underline-offset-4 hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[18rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto rounded-2xl border border-earth-200 bg-ivory p-6 shadow-card">
            {filterPanel}
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-earth-200 bg-ivory/60 px-4 py-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((o) => !o)}
              className="rounded-full bg-land-900 px-4 py-2 text-xs font-semibold text-ivory lg:hidden"
            >
              {mobileFiltersOpen ? 'Hide filters' : 'Show filters'}
            </button>
            <label className="flex items-center gap-2 text-xs font-medium text-earth-600">
              Sort
              <select
                className="input w-48"
                aria-label="Sort results"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as SortKey);
                  syncUrl();
                }}
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {mobileFiltersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 overflow-hidden rounded-2xl border border-earth-200 bg-ivory p-6 lg:hidden"
            >
              {filterPanel}
            </motion.div>
          )}

          {results.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-earth-200 bg-ivory/60 p-12 text-center">
              <p className="font-display text-xl font-semibold text-land-950">
                No properties match these filters
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-earth-600">
                Try widening the budget range or clearing a couple of feature filters.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 rounded-full bg-land-900 px-6 py-2.5 text-xs font-semibold text-ivory transition hover:bg-land-700"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p, i) => (
                <PropertyCard key={p.id} property={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-10 text-center text-[0.7rem] text-earth-400">
        All {results.length} listings shown are illustrative demo data ·{' '}
        <Link to="/terms" className="underline underline-offset-2">
          terms apply
        </Link>
      </p>
    </section>
  );
}

const BUDGET_STEPS = [
  { value: '2500000', label: '₹25 L' },
  { value: '5000000', label: '₹50 L' },
  { value: '10000000', label: '₹1 Cr' },
  { value: '25000000', label: '₹2.5 Cr' },
  { value: '50000000', label: '₹5 Cr' },
  { value: '100000000', label: '₹10 Cr' },
  { value: '200000000', label: '₹20 Cr' },
];

function FilterBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-land-900">
        {title}
      </h3>
      {children}
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-xs text-earth-600 transition-colors hover:text-land-950">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-earth-400 accent-land-800"
      />
      {label}
    </label>
  );
}
