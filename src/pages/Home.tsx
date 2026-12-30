import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROPERTIES, featured } from '../data/properties';
import { CATEGORY_PHOTO, HERO_SLIDES as HERO_PHOTOS, SITE_PHOTO } from '../data/photoAssets';
import { imgFallback } from '../lib/utils';
import { CATEGORIES, LOCATIONS } from '../data/taxonomy';
import { countByCategory, countByLocation } from '../data/properties';
import { useStore } from '../store/StoreContext';
import { PropertyCard } from '../components/PropertyCard';
import {
  AnimatedPrice,
  Badge,
  MagneticButton,
  Reveal,
  SectionHeading,
  Tilt,
} from '../components/Primitives';
import { IconArrow, IconLocation, IconSearch } from '../components/Icons';
import { formatPrice } from '../lib/utils';

const LocationGlobe = lazy(() =>
  import('../components/LocationGlobe').then((m) => ({ default: m.LocationGlobe }))
);
const GlobeLegend = lazy(() =>
  import('../components/LocationGlobe').then((m) => ({ default: m.GlobeLegend }))
);

const HERO_FALLBACKS = [
  '/img/prop-1-a.svg',
  '/img/prop-8-a.svg',
  '/img/prop-15-a.svg',
  '/img/prop-29-a.svg',
  '/img/prop-43-a.svg',
];

function heroSlide(i: number) {
  const photo = HERO_PHOTOS[i % Math.max(HERO_PHOTOS.length, 1)];
  return {
    src: photo?.src ?? HERO_FALLBACKS[i % HERO_FALLBACKS.length],
    alt: photo?.alt ?? 'Cinematic aerial farmland photography (illustrative)',
    fallback: HERO_FALLBACKS[i % HERO_FALLBACKS.length],
  };
}
const HERO_SLIDES = HERO_FALLBACKS.map((_, i) => heroSlide(i));

export default function Home() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { recentlyViewed } = useStore();
  const [slide, setSlide] = useState(0);
  const [activeLocation, setActiveLocation] = useState<string | null>('mokila');
  const ctaBgRef = useRef<HTMLImageElement>(null);

  // GSAP scrubbed landscape transition for the closing CTA band.
  useLayoutEffect(() => {
    if (reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ctaBgRef.current,
        { yPercent: -12, scale: 1.12 },
        {
          yPercent: 10,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: ctaBgRef.current?.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });
    return () => ctx.revert();
  }, [reduce]);


  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 700], [0, 180]);
  const contentY = useTransform(scrollY, [0, 700], [0, 60]);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5200);
    return () => window.clearInterval(id);
  }, [reduce]);

  const featuredList = featured().slice(0, 6);
  const recent = recentlyViewed
    .map((id) => PROPERTIES.find((p) => p.id === id))
    .filter((p): p is (typeof PROPERTIES)[number] => Boolean(p))
    .slice(0, 4);

  const totalValue = PROPERTIES.reduce((sum, p) => sum + p.price, 0);

  return (
    <div>
      {/* ---------------- HERO ---------------- */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-land-950">
        {/* Parallax media layers */}
        <motion.div style={{ y: heroY }} className="absolute inset-0">
          {HERO_SLIDES.map((slideAsset, i) => (
            <motion.img
              key={i}
              src={slideAsset.src}
              alt={slideAsset.alt}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
              initial={false}
              animate={{ opacity: i === slide ? 1 : 0, scale: i === slide ? 1 : 1.08 }}
              transition={{ duration: reduce ? 0 : 1.8, ease: 'easeInOut' }}
              onError={imgFallback(slideAsset.fallback)}
            />
          ))}
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-land-950/75 via-land-950/45 to-land-950/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(6,35,26,0.65)_100%)]" />

        <motion.div
          style={{ y: contentY }}
          className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-32 sm:px-6"
        >
          {/* Brand typography reveal */}
          <div className="overflow-hidden">
            <motion.p
              initial={{ y: reduce ? 0 : 40, opacity: reduce ? 1 : 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="text-xs font-semibold uppercase tracking-[0.5em] text-gold-400"
            >
              Landora · Hyderabad Land Marketplace
            </motion.p>
          </div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: reduce ? 0 : 70, opacity: reduce ? 1 : 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="font-display mt-5 max-w-4xl text-[2.6rem] font-semibold leading-[1.05] text-ivory sm:text-6xl lg:text-7xl"
            >
              Find Your Land.{' '}
              <span className="bg-gradient-to-r from-gold-300 via-gold-400 to-gold-600 bg-clip-text italic text-transparent">
                Build Your Future.
              </span>
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: reduce ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="mt-6 max-w-2xl text-sm leading-relaxed text-ivory/80 sm:text-base"
          >
            LANDORA curates agricultural lands, farm lands, residential plots, luxury farmhouses
            and commercial land parcels across Hyderabad’s fastest-growing corridors — Mokila to
            Adibatla, Shankarpally to Shadnagar. Compare, shortlist and enquire in one elegant
            journey. Every listing in this build is illustrative demo inventory.
          </motion.p>

          {/* Search interface */}
          <motion.form
            initial={{ opacity: 0, y: reduce ? 0 : 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45 }}
            className="mt-9 grid gap-3 rounded-3xl border border-ivory/15 bg-land-950/55 p-4 backdrop-blur-md sm:grid-cols-[1fr_1fr_1fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const params = new URLSearchParams();
              const loc = String(fd.get('location') ?? '');
              const cat = String(fd.get('category') ?? '');
              const budget = String(fd.get('budget') ?? '');
              if (loc) params.set('location', loc);
              if (cat) params.set('category', cat);
              if (budget) params.set('budget', budget);
              navigate(`/properties?${params.toString()}`);
            }}
          >
            <label className="flex items-center gap-3 rounded-2xl bg-ivory/95 px-4 py-3">
              <IconLocation className="h-5 w-5 shrink-0 text-gold-600" />
              <select name="location" aria-label="Select location" className="w-full bg-transparent text-sm text-land-950 outline-none">
                <option value="">Any Hyderabad location</option>
                {LOCATIONS.map((l) => (
                  <option key={l.key} value={l.key}>
                    {l.name} ({countByLocation(l.key)})
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-3 rounded-2xl bg-ivory/95 px-4 py-3">
              <IconSearch className="h-5 w-5 shrink-0 text-gold-600" />
              <select name="category" aria-label="Select category" className="w-full bg-transparent text-sm text-land-950 outline-none">
                <option value="">Any property category</option>
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-3 rounded-2xl bg-ivory/95 px-4 py-3">
              <span className="text-lg font-display font-semibold text-gold-600">₹</span>
              <select name="budget" aria-label="Select budget" className="w-full bg-transparent text-sm text-land-950 outline-none">
                <option value="">Any budget</option>
                <option value="5000000">Up to ₹50 L</option>
                <option value="10000000">Up to ₹1 Cr</option>
                <option value="25000000">Up to ₹2.5 Cr</option>
                <option value="50000000">Up to ₹5 Cr</option>
                <option value="100000000">Up to ₹10 Cr</option>
              </select>
            </label>
            <MagneticButton type="submit" variant="gold" className="sm:px-9">
              Explore Properties
            </MagneticButton>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="mt-7 flex flex-wrap items-center gap-4"
          >
            <MagneticButton onClick={() => navigate('/properties')} variant="gold">
              Explore Properties <IconArrow className="h-4 w-4" />
            </MagneticButton>
            <MagneticButton
              onClick={() => navigate('/list-property')}
              className="border border-ivory/40 bg-transparent text-ivory hover:bg-ivory hover:text-land-950"
            >
              List Your Property
            </MagneticButton>
            <div className="ml-auto hidden items-center gap-1.5 sm:flex">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to hero scene ${i + 1}`}
                  onClick={() => setSlide(i)}
                  className={
                    i === slide
                      ? 'h-1.5 w-8 rounded-full bg-gold-400 transition-all'
                      : 'h-1.5 w-3 rounded-full bg-ivory/40 transition-all hover:bg-ivory/70'
                  }
                />
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Animated location ticker */}
        <div className="absolute inset-x-0 bottom-0 overflow-hidden border-t border-ivory/10 bg-land-950/70 py-3 backdrop-blur">
          <div className="marquee-track gap-10">
            {[...LOCATIONS, ...LOCATIONS].map((l, i) => (
              <span
                key={`${l.key}-${i}`}
                className="flex shrink-0 items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-ivory/70"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                {l.name} · {countByLocation(l.key)} demo parcels
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- STATS ---------------- */}
      <section className="relative bg-ivory">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            { label: 'Demo listings live', value: PROPERTIES.length, suffix: '' },
            { label: 'Hyderabad locations', value: LOCATIONS.length, suffix: '' },
            { label: 'Curated categories', value: CATEGORIES.length, suffix: '' },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="rounded-2xl border border-earth-200 bg-ivory p-6 text-center shadow-card">
                <p className="font-display text-4xl font-semibold text-land-800">{s.value}</p>
                <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-earth-600">
                  {s.label}
                </p>
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.24}>
            <div className="rounded-2xl border border-gold-500/40 bg-gradient-to-br from-land-900 to-land-950 p-6 text-center shadow-card">
              <AnimatedPrice
                value={totalValue}
                format={formatPrice}
                className="font-display block text-4xl font-semibold text-gold-300"
              />
              <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-ivory/60">
                Combined portfolio value (demo)
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- CATEGORIES ---------------- */}
      <section className="bg-ivory pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Shop by collection"
            title="Land collections crafted for every ambition"
            subtitle="Eight curated shopping collections, each with its own banner, filters and hand-set demo inventory."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c, i) => {
              const banner = CATEGORY_PHOTO[c.key];
              const cover = PROPERTIES[i * 7];
              return (
                <Reveal key={c.key} delay={(i % 4) * 0.07}>
                  <Tilt intensity={7}>
                    <Link
                      to={`/properties?category=${c.key}`}
                      className="group block overflow-hidden rounded-2xl border border-earth-200 shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-500/60 hover:shadow-lift"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden shimmer">
                        <img
                          src={banner?.src ?? cover?.images[0] ?? '/img/prop-1-a.svg'}
                          alt={
                            banner?.alt ??
                            `${c.name} — illustrative ${c.name.toLowerCase()} photography`
                          }
                          loading="lazy"
                          decoding="async"
                          onError={imgFallback(
                            cover?.fallbackImages[0] ?? '/img/prop-1-a.svg'
                          )}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-land-950/80 via-transparent to-transparent" />
                        <span className="absolute bottom-3 left-3 rounded-full bg-land-950/80 px-3 py-1 text-[0.65rem] font-semibold tracking-wide text-gold-300">
                          {countByCategory(c.key)} listings
                        </span>
                      </div>
                      <div className="bg-ivory p-5">
                        <h3 className="font-display text-lg font-semibold text-land-950 transition-colors group-hover:text-land-700">
                          {c.name}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-earth-600">
                          {c.blurb}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-gold-600">
                          Explore collection <IconArrow className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  </Tilt>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- 3D GLOBE ---------------- */}
      <section className="relative overflow-hidden bg-land-950 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            dark
            eyebrow="Interactive 3D"
            title="Spin the Hyderabad land globe"
            subtitle="Drag the globe, tap a golden marker and jump straight into that location’s demo collection."
          />
          <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
            <Reveal>
              <Suspense
                fallback={
                  <div className="grid h-[26rem] place-items-center rounded-3xl border border-ivory/10 bg-land-900/40">
                    <p className="shimmer rounded-full px-6 py-3 text-xs uppercase tracking-[0.3em] text-ivory/70">
                      Loading 3D scene…
                    </p>
                  </div>
                }
              >
                <LocationGlobe className="h-[26rem] rounded-3xl border border-ivory/10 bg-gradient-to-b from-land-900/60 to-land-950">
                  <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-land-950/70 px-4 py-1.5 text-[0.65rem] uppercase tracking-[0.25em] text-ivory/70">
                    Drag to rotate · Click a marker
                  </p>
                </LocationGlobe>
              </Suspense>
            </Reveal>
            <Reveal delay={0.15}>
              <Suspense fallback={<div className="shimmer h-96 rounded-3xl" />}>
                <div className="rounded-3xl border border-ivory/10 bg-land-900/40 p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold text-ivory">
                      Location collections
                    </h3>
                    <Badge tone="gold">Live counts</Badge>
                  </div>
                  <GlobeLegend activeKey={activeLocation} />
                  <Link
                    to="/locations"
                    className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300 hover:text-gold-400"
                  >
                    Browse all locations <IconArrow className="h-4 w-4" />
                  </Link>
                </div>
              </Suspense>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- FEATURED ---------------- */}
      <section className="bg-ivory py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Handpicked"
            title="Featured demo estates of the season"
            subtitle="Editorial picks across farmhouses, plotted developments and investment corridors."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {featuredList.map((p, i) => (
              <PropertyCard key={p.id} property={p} index={i} />
            ))}
          </div>
          <Reveal className="mt-10 text-center">
            <MagneticButton onClick={() => navigate('/properties')}>
              View all {PROPERTIES.length} properties
            </MagneticButton>
          </Reveal>
        </div>
      </section>

      {/* ---------------- RECENTLY VIEWED ---------------- */}
      {recent.length > 0 && (
        <section className="bg-earth-100/60 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Pick up where you left"
              title="Recently viewed parcels"
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {recent.map((p, i) => (
                <PropertyCard key={p.id} property={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section className="bg-ivory py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="The LANDORA way"
            title="From discovery to site visit in four refined steps"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              { n: '01', t: 'Discover', d: 'Filter by location, budget, land size, road access and amenities.' },
              { n: '02', t: 'Compare', d: 'Shortlist parcels into the wishlist and compare up to four side by side.' },
              { n: '03', t: 'Enquire', d: 'Add properties to the enquiry cart and request callbacks or site visits.' },
              { n: '04', t: 'Visit', d: 'Coordinate a guided field visit with the advisory desk (demo workflow).' },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <div className="relative h-full rounded-2xl border border-earth-200 bg-ivory p-6 shadow-card transition hover:border-gold-500/60">
                  <span className="font-display text-3xl font-semibold text-gold-500">{s.n}</span>
                  <h3 className="font-display mt-3 text-lg font-semibold text-land-950">{s.t}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-earth-600">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="relative overflow-hidden bg-land-950 py-20">
        <img
          ref={ctaBgRef}
          src={SITE_PHOTO.listing?.src ?? '/img/prop-22-b.svg'}
          alt="Illustrative farmland photography (Unsplash stock)"
          aria-hidden="true"
          loading="lazy"
          onError={imgFallback('/img/prop-22-b.svg')}
          className="absolute inset-0 h-full w-full object-cover opacity-25 will-change-transform"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-gold-400">
              Own possibilities
            </p>
            <h2 className="font-display mt-4 text-3xl font-semibold text-ivory sm:text-5xl">
              Your land portfolio begins with a single enquiry.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ivory/70">
              Landowners around Hyderabad can also showcase their parcel on LANDORA. Submit a
              listing request and our curation desk walks you through the demo workflow.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <MagneticButton variant="gold" onClick={() => navigate('/properties')}>
                Start Exploring
              </MagneticButton>
              <MagneticButton
                onClick={() => navigate('/list-property')}
                className="border border-ivory/40 bg-transparent text-ivory hover:bg-ivory hover:text-land-950"
              >
                List Your Property
              </MagneticButton>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
