import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useStore } from '../store/StoreContext';
import type { Property } from '../data/properties';
import { CATEGORY_BY_KEY, LOCATION_BY_KEY } from '../data/taxonomy';
import { cn, formatArea, formatPrice, imgFallback, unitLabel } from '../lib/utils';
import {
  IconCart,
  IconCompare,
  IconEye,
  IconHeart,
  IconLocation,
} from './Icons';
import { Badge, Tilt } from './Primitives';

export function PropertyCard({
  property,
  index = 0,
}: {
  property: Property;
  index?: number;
}) {
  const {
    wishlist,
    compare,
    cart,
    toggleWishlist,
    toggleCompare,
    addToCart,
    openQuickView,
  } = useStore();
  const reduce = useReducedMotion();
  const location = LOCATION_BY_KEY[property.locationKey];
  const category = CATEGORY_BY_KEY[property.categoryKey];
  const saved = wishlist.includes(property.id);
  const comparing = compare.includes(property.id);
  const inCart = cart.includes(property.id);

  return (
    <motion.article
      initial={reduce ? undefined : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      <Tilt intensity={5} className="h-full">
        <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-earth-200 bg-ivory shadow-card transition-all duration-500 group-hover:-translate-y-1.5 group-hover:border-gold-500/60 group-hover:shadow-lift">
          {/* Media */}
          <div className="relative aspect-[4/3] overflow-hidden shimmer">
            <Link to={`/property/${property.id}`} aria-label={`View ${property.name}`}>
              <img
                src={property.images[0]}
                alt={property.imageAlt[0] ?? `${property.name} — illustrative land photography`}
                loading="lazy"
                decoding="async"
                onError={imgFallback(property.fallbackImages[0])}
                className="absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.06] group-hover:opacity-0"
              />
              <img
                src={property.images[1]}
                alt={`Alternate view of ${property.name} — illustrative stock photography`}
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                onError={imgFallback(property.fallbackImages[1] ?? property.fallbackImages[0])}
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 group-hover:scale-[1.06] group-hover:opacity-100"
              />
            </Link>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-land-950/55 via-transparent to-transparent" />

            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              <Badge tone="ivory">{category?.short ?? 'Land'}</Badge>
              <Badge tone="gold">DEMO</Badge>
              {property.featured && <Badge tone="ivory">Featured</Badge>}
            </div>

            {/* Floating action rail */}
            <div className="absolute right-3 top-3 flex flex-col gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100 group-focus-within:opacity-100 max-sm:opacity-100">
              <CardIcon
                label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                active={saved}
                onClick={() => toggleWishlist(property.id)}
                icon={<IconHeart className="h-4 w-4" filled={saved} />}
              />
              <CardIcon
                label={comparing ? 'Remove from compare' : 'Add to compare'}
                active={comparing}
                onClick={() => toggleCompare(property.id)}
                icon={<IconCompare className="h-4 w-4" />}
              />
              <CardIcon
                label="Quick view"
                onClick={() => openQuickView(property)}
                icon={<IconEye className="h-4 w-4" />}
              />
              <CardIcon
                label={inCart ? 'Already in enquiry cart' : 'Add to enquiry cart'}
                active={inCart}
                onClick={() => addToCart(property.id)}
                icon={<IconCart className="h-4 w-4" />}
              />
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-ivory">
              <span className="glass-dark rounded-full px-3 py-1 text-[0.7rem] font-medium tracking-wide">
                {property.id}
              </span>
              <span className="font-display text-lg font-semibold text-gold-300 drop-shadow">
                {formatPrice(property.price)}
              </span>
            </div>
          </div>

          {/* Body */}
          <div className="flex flex-1 flex-col gap-3 p-5">
            <div>
              <h3 className="font-display text-xl font-semibold leading-snug text-land-950">
                <Link to={`/property/${property.id}`} className="transition-colors hover:text-land-700">
                  {property.name}
                </Link>
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-earth-600">
                <IconLocation className="h-4 w-4 text-gold-600" />
                {location?.name}, {location?.district} District, Hyderabad
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-2 rounded-xl bg-earth-100/70 p-3 text-center">
              <Spec label="Area" value={formatArea(property.area, property.unit)} />
              <Spec
                label={`Per ${unitLabel(property.unit)}`}
                value={
                  property.unit === 'acre'
                    ? `${(property.pricePerUnit / 1e7).toFixed(2)} Cr`
                    : `₹${Math.round(property.pricePerUnit / 1000)}K`
                }
              />
              <Spec label="Road" value={`${property.roadFt} ft`} />
            </dl>

            <p className="line-clamp-2 text-xs leading-relaxed text-earth-600">
              {property.headline}. {property.water ? 'Water access available' : 'Water to be arranged'}
              {property.gated ? ' · Gated layout' : ''}.
            </p>

            <div className="mt-auto flex items-center gap-2 pt-1">
              <Link
                to={`/property/${property.id}`}
                className="inline-flex flex-1 items-center justify-center rounded-full bg-land-900 px-4 py-2 text-xs font-semibold tracking-wide text-ivory transition-colors hover:bg-land-700"
              >
                View Property
              </Link>
              <button
                type="button"
                onClick={() => addToCart(property.id)}
                className={cn(
                  'rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition-colors',
                  inCart
                    ? 'border-gold-500 bg-gold-500/15 text-gold-600'
                    : 'border-land-900/25 text-land-900 hover:border-land-900 hover:bg-land-900 hover:text-ivory'
                )}
              >
                {inCart ? 'In Cart' : 'Enquire'}
              </button>
            </div>
          </div>
        </div>
      </Tilt>
    </motion.article>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.6rem] uppercase tracking-[0.14em] text-earth-400">{label}</dt>
      <dd className="mt-0.5 text-xs font-semibold text-land-950">{value}</dd>
    </div>
  );
}

function CardIcon({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      className={cn(
        'grid h-9 w-9 place-items-center rounded-full border backdrop-blur transition-colors',
        active
          ? 'border-gold-400 bg-gold-500 text-land-950'
          : 'border-ivory/50 bg-ivory/80 text-land-900 hover:border-gold-500 hover:text-gold-600'
      )}
    >
      {icon}
    </motion.button>
  );
}
