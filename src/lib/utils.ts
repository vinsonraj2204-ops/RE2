export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

/** Formats large INR values the way Indian property portals do. */
export function formatPrice(value: number): string {
  if (value >= 1e7) {
    const cr = value / 1e7;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }
  if (value >= 1e5) {
    const lakh = value / 1e5;
    return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)} L`;
  }
  return `₹${value.toLocaleString('en-IN')}`;
}

export function formatArea(area: number, unit: string): string {
  const label = unit === 'acre' ? 'Acre' : unit === 'acre-sqft' ? 'Acres' : 'Sq Yds';
  return `${area.toLocaleString('en-IN')} ${area === 1 && unit === 'acre' ? 'Acre' : label}`;
}

export function unitLabel(unit: 'acre' | 'sqyd'): string {
  return unit === 'acre' ? 'Acre' : 'Sq Yd';
}

export function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/** Seed-based deterministic pseudo random generator. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Swaps a failed stock photograph for its locally generated SVG fallback. */
export function imgFallback(fallback: string) {
  return (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.onerror = null;
    img.src = fallback;
  };
}

/** Fade-in once decoded — prevents flashes while photography streams in. */
export function imgLoaded(e: React.SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.style.opacity = '1';
}
