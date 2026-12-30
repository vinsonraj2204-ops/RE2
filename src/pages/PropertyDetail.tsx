import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { getProperty, similarTo } from '../data/properties';
import { CATEGORY_BY_KEY, LOCATION_BY_KEY } from '../data/taxonomy';
import { useStore } from '../store/StoreContext';
import { Lightbox } from '../components/Modals';
import { PropertyCard } from '../components/PropertyCard';
import { Badge, Reveal } from '../components/Primitives';
import {
  IconArea,
  IconCalendar,
  IconCart,
  IconCheck,
  IconCompare,
  IconHeart,
  IconLocation,
  IconPhone,
  IconRoad,
  IconWater,
  IconBolt,
  IconGate,
} from '../components/Icons';
import { cn, formatArea, formatDate, formatPrice, imgFallback, imgLoaded, unitLabel } from '../lib/utils';
import { NotFoundPage } from './NotFound';

export default function PropertyDetailPage() {
  const { id = '' } = useParams();
  const property = getProperty(id);
  const {
    wishlist,
    compare,
    cart,
    toggleWishlist,
    toggleCompare,
    addToCart,
    openEnquiry,
    pushRecentlyViewed,
  } = useStore();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (property) {
      pushRecentlyViewed(property.id);
      window.scrollTo({ top: 0 });
    }
  }, [property, pushRecentlyViewed]);

  if (!property) return <NotFoundPage />;

  const location = LOCATION_BY_KEY[property.locationKey];
  const category = CATEGORY_BY_KEY[property.categoryKey];
  // Category-matched stock photography, three unique frames per listing.
  const gallery = property.images;
  const galleryAlts = gallery.map(
    (_, i) => property.imageAlt[i] ?? `${property.name} — illustrative stock photography`
  );
  const galleryFallbacks = gallery.map((src, i) =>
    src.startsWith('/photos/') ? property.fallbackImages[i % property.fallbackImages.length] : src
  );
  const similar = similarTo(property);
  const saved = wishlist.includes(property.id);
  const comparing = compare.includes(property.id);
  const inCart = cart.includes(property.id);

  const actionBtn =
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold tracking-wide transition-colors';

  return (
    <div className="pt-24 sm:pt-28">
      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav className="mb-5 flex flex-wrap items-center gap-2 text-[0.7rem] text-earth-600" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-land-900">Home</Link>
          <span>/</span>
          <Link to="/properties" className="hover:text-land-900">Properties</Link>
          <span>/</span>
          <Link to={`/properties?category=${property.categoryKey}`} className="hover:text-land-900">
            {category?.name}
          </Link>
          <span>/</span>
          <span className="text-land-950">{property.id}</span>
        </nav>

        <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
          <button
            type="button"
            className="group relative aspect-[16/10] overflow-hidden rounded-3xl shimmer"
            onClick={() => setLightboxIndex(0)}
            aria-label="Open image gallery"
          >
            <motion.img
              key={gallery[0]}
              src={gallery[0]}
              alt={galleryAlts[0]}
              loading="eager"
              decoding="async"
              onLoad={imgLoaded}
              onError={imgFallback(galleryFallbacks[0])}
              initial={{ scale: 1.05, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <span className="absolute bottom-4 left-4 rounded-full bg-land-950/70 px-4 py-1.5 text-[0.7rem] font-medium tracking-wide text-ivory">
              Click to enlarge · {gallery.length} visuals
            </span>
          </button>
          <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            {gallery.slice(1, 4).map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setLightboxIndex(i + 1)}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl shimmer lg:aspect-auto lg:h-full"
                aria-label={`Open gallery image ${i + 2}`}
              >
                <img
                  src={src}
                  alt={galleryAlts[i + 1]}
                  loading="lazy"
                  decoding="async"
                  onError={imgFallback(galleryFallbacks[i + 1])}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Header block */}
      <section className="mx-auto mt-10 grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{category?.name}</Badge>
            <Badge tone="gold">DEMO LISTING</Badge>
            {property.featured && <Badge>Featured</Badge>}
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-earth-400">
              Listed {formatDate(property.listedAt)}
            </span>
          </div>

          <h1 className="font-display mt-4 text-3xl font-semibold leading-tight text-land-950 sm:text-4xl lg:text-5xl">
            {property.name}
          </h1>
          <p className="mt-3 flex items-center gap-2 text-sm font-medium text-earth-600">
            <IconLocation className="h-5 w-5 text-gold-600" />
            {location?.name}, {location?.district} District, Hyderabad, Telangana · Property ID{' '}
            {property.id}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <HighlightTile icon={<IconArea className="h-5 w-5" />} label="Total area" value={formatArea(property.area, property.unit)} />
            <HighlightTile
              icon={<span className="font-display text-base font-bold">₹</span>}
              label={`Price per ${unitLabel(property.unit)}`}
              value={
                property.unit === 'acre'
                  ? `${(property.pricePerUnit / 1e7).toFixed(2)} Cr`
                  : `₹${property.pricePerUnit.toLocaleString('en-IN')}`
              }
            />
            <HighlightTile icon={<IconRoad className="h-5 w-5" />} label="Approach road" value={`${property.roadFt} ft`} />
          </div>

          {/* Action bar */}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openEnquiry(property, 'callback')}
              className={cn(actionBtn, 'bg-land-900 text-ivory hover:bg-land-700')}
            >
              <IconPhone className="h-4 w-4" /> Request Callback
            </button>
            <button
              type="button"
              onClick={() => openEnquiry(property, 'visit')}
              className={cn(actionBtn, 'bg-gradient-to-r from-gold-400 to-gold-600 text-land-950 hover:brightness-105')}
            >
              <IconCalendar className="h-4 w-4" /> Schedule Site Visit
            </button>
            <button
              type="button"
              onClick={() => addToCart(property.id)}
              className={cn(
                actionBtn,
                inCart
                  ? 'border border-gold-500 bg-gold-500/15 text-gold-600'
                  : 'border border-land-900/25 text-land-900 hover:bg-land-900 hover:text-ivory'
              )}
            >
              <IconCart className="h-4 w-4" /> {inCart ? 'In Enquiry Cart' : 'Add to Enquiry Cart'}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(property.id)}
              className={cn(actionBtn, saved ? 'border border-gold-500 text-gold-600' : 'border border-land-900/25 text-land-900 hover:bg-land-900 hover:text-ivory')}
            >
              <IconHeart className="h-4 w-4" filled={saved} /> {saved ? 'Wishlisted' : 'Add to Wishlist'}
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              className={cn(actionBtn, comparing ? 'border border-gold-500 text-gold-600' : 'border border-land-900/25 text-land-900 hover:bg-land-900 hover:text-ivory')}
            >
              <IconCompare className="h-4 w-4" /> {comparing ? 'In Compare' : 'Add to Compare'}
            </button>
          </div>

          {/* Description */}
          <Reveal className="mt-10">
            <h2 className="font-display text-2xl font-semibold text-land-950">About this property</h2>
            <p className="mt-4 text-sm leading-relaxed text-earth-600">{property.description}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {property.features.map((f) => (
                <span key={f} className="inline-flex items-center gap-1.5 rounded-full border border-earth-200 bg-earth-100/60 px-3 py-1.5 text-[0.7rem] font-medium text-land-900">
                  <IconCheck className="h-3.5 w-3.5 text-gold-600" /> {f}
                </span>
              ))}
            </div>
          </Reveal>

          {/* Specifications */}
          <Reveal className="mt-12">
            <h2 className="font-display text-2xl font-semibold text-land-950">Specifications</h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <SpecRow k="Property ID" v={property.id} />
              <SpecRow k="Category" v={category?.name ?? '—'} />
              <SpecRow k="Location" v={`${location?.name}, ${location?.district}`} />
              <SpecRow k="Extent" v={formatArea(property.area, property.unit)} />
              <SpecRow k="Rate" v={`${formatPrice(property.pricePerUnit)} per ${unitLabel(property.unit)}`} />
              <SpecRow k="Total price" v={formatPrice(property.price)} />
              <SpecRow k="Facing" v={property.facing} />
              <SpecRow k="Soil type" v={property.soil} />
              <SpecRow k="Approach road" v={`${property.roadFt} ft`} />
              <SpecRow k="Water availability" v={property.water ? 'Available (demo field note)' : 'To be arranged by buyer'} />
              <SpecRow k="Electricity" v={property.electricity ? 'Available near boundary' : 'Not at boundary'} />
              <SpecRow k="Gated community" v={property.gated ? 'Yes' : 'No'} />
            </dl>
          </Reveal>

          {/* Road access and amenities */}
          <Reveal className="mt-12">
            <h2 className="font-display text-2xl font-semibold text-land-950">Road access &amp; amenities</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <AmenityTile icon={<IconRoad className="h-6 w-6" />} label="Approach road" value={`${property.roadFt} ft`} />
              <AmenityTile icon={<IconWater className="h-6 w-6" />} label="Water" value={property.water ? 'Available' : 'To arrange'} active={property.water} />
              <AmenityTile icon={<IconBolt className="h-6 w-6" />} label="Electricity" value={property.electricity ? 'Available' : 'Not at boundary'} active={property.electricity} />
              <AmenityTile icon={<IconGate className="h-6 w-6" />} label="Gated" value={property.gated ? 'Gated layout' : 'Open parcel'} active={property.gated} />
            </div>
          </Reveal>

          {/* Ownership / legal — clearly unverified */}
          <Reveal className="mt-12">
            <h2 className="font-display text-2xl font-semibold text-land-950">
              Ownership &amp; legal fields
            </h2>
            <div className="mt-5 rounded-2xl border border-dashed border-gold-500/60 bg-gold-500/5 p-6">
              <dl className="grid gap-3 sm:grid-cols-2">
                <SpecRow k="Ownership documents" v={property.ownershipNote} />
                <SpecRow k="Approvals / layout status" v={property.approvalNote} />
                <SpecRow k="Listing status" v="DEMO — illustrative listing" />
                <SpecRow k="Availability" v="Not guaranteed — demo inventory only" />
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-earth-600">
                LANDORA does not verify titles, survey numbers, EC records, approvals or ownership
                for demo listings. Nothing on this page is an offer, representation or solicitation.
                Always engage independent legal counsel before any real property transaction.
              </p>
            </div>
          </Reveal>

          {/* Location map */}
          <Reveal className="mt-12">
            <h2 className="font-display text-2xl font-semibold text-land-950">Interactive location map</h2>
            <p className="mt-2 text-xs text-earth-600">
              Indicative map for {location?.name} — demo coordinates, not survey-grade.
            </p>
            <div className="relative mt-5 aspect-[16/8] overflow-hidden rounded-3xl border border-earth-200 bg-land-100">
              <svg viewBox="0 0 800 400" className="h-full w-full" role="img" aria-label={`Indicative map of ${location?.name}`}>
                <rect width="800" height="400" fill="#eef4ec" />
                {[...Array(9)].map((_, i) => (
                  <line key={`v${i}`} x1={i * 100} y1="0" x2={i * 100} y2="400" stroke="#d7e4d6" strokeWidth="1" />
                ))}
                {[...Array(5)].map((_, i) => (
                  <line key={`h${i}`} x1="0" y1={i * 100} x2="800" y2={i * 100} stroke="#d7e4d6" strokeWidth="1" />
                ))}
                <path d="M0 260 Q200 200 400 250 T800 210" stroke="#a9cfa9" strokeWidth="26" fill="none" opacity="0.7" />
                <path d="M0 260 Q200 200 400 250 T800 210" stroke="#f7f3df" strokeWidth="2" strokeDasharray="14 10" fill="none" />
                <path d="M120 400 Q180 220 620 60" stroke="#c9d6c2" strokeWidth="10" fill="none" opacity="0.8" />
                <circle cx="400" cy="210" r="46" fill="#c8a253" opacity="0.18" />
                <circle cx="400" cy="210" r="10" fill="#c8a253" />
                <circle cx="400" cy="210" r="20" fill="none" stroke="#a9863f" strokeWidth="2" opacity="0.7">
                  <animate attributeName="r" values="14;30;14" dur="3s" repeatCount="indefinite" />
                </circle>
                <text x="416" y="188" fontSize="15" fill="#0a3527" fontFamily="Georgia, serif">{location?.name}</text>
                <text x="416" y="208" fontSize="11" fill="#6f6350">Hyderabad corridor · demo pin</text>
              </svg>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {location?.landmarks.map((lm) => (
                <div key={lm.name} className="rounded-2xl border border-earth-200 bg-ivory p-4">
                  <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold-600">Landmark</p>
                  <p className="mt-1.5 text-sm font-semibold text-land-950">{lm.name}</p>
                  <p className="text-xs text-earth-600">{lm.distance} (approx.)</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Floating sidebar */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-earth-200 bg-ivory p-7 shadow-card">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-earth-400">
              Asking price (demo)
            </p>
            <p className="font-display mt-2 text-4xl font-semibold text-land-800">
              {formatPrice(property.price)}
            </p>
            <p className="mt-1 text-xs text-earth-600">
              {formatPrice(property.pricePerUnit)} per {unitLabel(property.unit)} ·{' '}
              {formatArea(property.area, property.unit)}
            </p>
            <div className="gold-hairline my-6" />
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-earth-400">
              Consultant desk (demo)
            </p>
            <div className="mt-3 flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-land-900 font-display text-lg font-semibold text-gold-300">
                {property.consultant.name.charAt(0)}
              </span>
              <div>
                <p className="text-sm font-semibold text-land-950">{property.consultant.name}</p>
                <p className="text-xs text-earth-600">{property.consultant.designation}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-earth-600">
              {property.consultant.phone} · {property.consultant.experience} advisory experience ·
              identity not verified
            </p>
            <div className="mt-6 grid gap-2">
              <button
                type="button"
                onClick={() => openEnquiry(property, 'callback')}
                className={cn(actionBtn, 'w-full bg-land-900 text-ivory hover:bg-land-700')}
              >
                <IconPhone className="h-4 w-4" /> Request Callback
              </button>
              <button
                type="button"
                onClick={() => openEnquiry(property, 'visit')}
                className={cn(actionBtn, 'w-full bg-gradient-to-r from-gold-400 to-gold-600 text-land-950 hover:brightness-105')}
              >
                <IconCalendar className="h-4 w-4" /> Schedule Site Visit
              </button>
              <button
                type="button"
                onClick={() => openEnquiry(property, 'enquiry')}
                className={cn(actionBtn, 'w-full border border-land-900/25 text-land-900 hover:bg-land-900 hover:text-ivory')}
              >
                Send Enquiry
              </button>
            </div>
            <p className="mt-5 text-[0.65rem] leading-relaxed text-earth-400">
              Demo interface. Forms record submissions locally in your browser only; no payment,
              booking or ownership transfer is offered anywhere on LANDORA.
            </p>
          </div>
        </aside>
      </section>

      {/* Similar properties */}
      {similar.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <Reveal>
            <h2 className="font-display text-2xl font-semibold text-land-950 sm:text-3xl">
              Similar properties you may like
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {similar.map((p, i) => (
              <PropertyCard key={p.id} property={p} index={i} />
            ))}
          </div>
        </section>
      )}

      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            images={gallery}
            index={lightboxIndex}
            caption={`${property.name} · ${property.id} · demo visuals`}
            onClose={() => setLightboxIndex(null)}
            onNavigate={setLightboxIndex}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function HighlightTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-earth-200 bg-ivory p-4 shadow-card">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-land-900 text-gold-400">
        {icon}
      </span>
      <div>
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-earth-400">{label}</p>
        <p className="mt-0.5 text-sm font-semibold text-land-950">{value}</p>
      </div>
    </div>
  );
}

function AmenityTile({ icon, label, value, active }: { icon: React.ReactNode; label: string; value: string; active?: boolean }) {
  return (
    <div className={cn(
      'rounded-2xl border p-5 text-center transition-colors',
      active === undefined
        ? 'border-earth-200 bg-ivory'
        : active
          ? 'border-gold-500/60 bg-gold-500/10'
          : 'border-earth-200 bg-ivory opacity-70'
    )}>
      <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-earth-100 text-land-800">{icon}</span>
      <p className="mt-3 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-earth-400">{label}</p>
      <p className="mt-1 text-xs font-semibold text-land-950">{value}</p>
    </div>
  );
}

function SpecRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl bg-earth-100/60 px-4 py-3">
      <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-earth-600">{k}</dt>
      <dd className="max-w-[60%] text-right text-xs font-semibold text-land-950">{v}</dd>
    </div>
  );
}
