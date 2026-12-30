import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../store/StoreContext';
import { PROPERTIES, countByCategory } from '../data/properties';
import { CATEGORIES, LOCATIONS } from '../data/taxonomy';
import { CATEGORY_PHOTO } from '../data/photoAssets';
import { imgFallback } from '../lib/utils';
import { cn } from '../lib/utils';
import { Logo } from './Logo';
import {
  IconCart,
  IconClose,
  IconCompare,
  IconHeart,
  IconMenu,
  IconSearch,
  IconUser,
} from './Icons';

function countByLocationSafe(key: string) {
  return PROPERTIES.filter((p) => p.locationKey === key).length;
}

export function Header() {
  const { wishlist, compare, cart, user } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<null | 'properties' | 'locations'>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openMenu = (m: 'properties' | 'locations') => {
    window.clearTimeout(closeTimer.current);
    setMenu(m);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenu(null), 180);
  };

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[80] transition-all duration-500',
          scrolled ? 'glass shadow-card' : 'bg-gradient-to-b from-land-950/70 to-transparent'
        )}
        onMouseLeave={scheduleClose}
      >
        <div
          className={cn(
            'mx-auto flex max-w-7xl items-center gap-4 px-4 transition-all duration-500 sm:px-6',
            scrolled ? 'py-3' : 'py-5'
          )}
        >
          <Logo dark />

          {/* Desktop nav */}
          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Primary">
            <NavLink to="/">Home</NavLink>
            <div
              className="relative"
              onMouseEnter={() => openMenu('properties')}
              onMouseLeave={scheduleClose}
            >
              <NavLink to="/properties">Explore Properties</NavLink>
              <MegaMenu open={menu === 'properties'} kind="properties" />
            </div>
            <div
              className="relative"
              onMouseEnter={() => openMenu('locations')}
              onMouseLeave={scheduleClose}
            >
              <NavLink to="/locations">Locations</NavLink>
              <MegaMenu open={menu === 'locations'} kind="locations" />
            </div>
            <NavLink to="/properties?category=residential-plots">Open Plots</NavLink>
            <NavLink to="/properties?category=farmhouses">Farmhouses</NavLink>
            <NavLink to="/list-property">List Your Property</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>

          {/* Utility actions */}
          <div className="ml-auto flex items-center gap-1 lg:ml-4">
            <IconLink
              label="Search properties"
              onClick={() => setSearchOpen((s) => !s)}
              icon={<IconSearch className="h-[1.15rem] w-[1.15rem]" />}
            />
            <IconLink to="/wishlist" label="Wishlist" count={wishlist.length} icon={<IconHeart className="h-[1.15rem] w-[1.15rem]" />} />
            <IconLink to="/compare" label="Compare" count={compare.length} icon={<IconCompare className="h-[1.15rem] w-[1.15rem]" />} />
            <IconLink to="/cart" label="Enquiry cart" count={cart.length} icon={<IconCart className="h-[1.15rem] w-[1.15rem]" />} />
            <IconLink
              to="/account"
              label={user ? `${user.name} — account` : 'Sign in or register'}
              icon={<IconUser className="h-[1.15rem] w-[1.15rem]" />}
              text={user ? user.name.split(' ')[0] : 'Sign In'}
            />
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-ivory transition hover:bg-ivory/10 lg:hidden"
            >
              <IconMenu className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Collapsible search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-ivory/10 bg-land-950/95"
            >
              <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6">
                <SearchInput autoFocus onDone={() => setSearchOpen(false)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="relative rounded-full px-3.5 py-2 text-[0.78rem] font-medium tracking-wide text-ivory/90 transition-colors hover:text-gold-300"
    >
      {children}
    </Link>
  );
}

function IconLink({
  to,
  label,
  icon,
  count,
  onClick,
  text,
}: {
  to?: string;
  label: string;
  icon: React.ReactNode;
  count?: number;
  onClick?: () => void;
  text?: string;
}) {
  const inner = (
    <>
      {icon}
      {typeof count === 'number' && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold-500 px-1 text-[0.6rem] font-bold text-land-950">
          {count}
        </span>
      )}
      {text && <span className="ml-1.5 hidden text-[0.78rem] font-medium xl:inline">{text}</span>}
    </>
  );
  const cls =
    'relative flex items-center rounded-full px-2.5 py-2 text-ivory/90 transition hover:bg-ivory/10 hover:text-gold-300';
  if (to) {
    return (
      <Link to={to} aria-label={label} title={label} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

function MegaMenu({ open, kind }: { open: boolean; kind: 'properties' | 'locations' }) {
  if (!open) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="absolute left-1/2 top-full z-50 w-[min(64rem,90vw)] -translate-x-1/2 pt-3"
    >
      <div className="overflow-hidden rounded-2xl border border-earth-200 bg-ivory shadow-lift">
        {kind === 'properties' ? (
          <div className="grid gap-6 p-6 sm:grid-cols-3 lg:grid-cols-4">
            {CATEGORIES.map((c, i) => (
              <Link
                key={c.key}
                to={`/properties?category=${c.key}`}
                className="group flex flex-col gap-3 rounded-xl p-3 transition-colors hover:bg-earth-100"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg shimmer">
                  <img
                    src={CATEGORY_PHOTO[c.key]?.src ?? PROPERTIES[i * 7]?.images[0]}
                    alt={CATEGORY_PHOTO[c.key]?.alt ?? `${c.name} — illustrative stock photography`}
                    loading="lazy"
                    decoding="async"
                    onError={imgFallback(PROPERTIES[i * 7]?.fallbackImages[0] ?? '/img/prop-1-a.svg')}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-1.5 right-1.5 rounded-full bg-land-950/80 px-2 py-0.5 text-[0.6rem] font-semibold text-gold-300">
                    {countByCategory(c.key)} listings
                  </span>
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-land-950 group-hover:text-land-700">
                    {c.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[0.7rem] leading-relaxed text-earth-600">
                    {c.blurb}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid gap-2 p-6 sm:grid-cols-2 lg:grid-cols-3">
            {LOCATIONS.map((l) => (
              <Link
                key={l.key}
                to={`/locations/${l.key}`}
                className="group flex items-center justify-between gap-4 rounded-xl border border-transparent p-3 transition-colors hover:border-earth-200 hover:bg-earth-100"
              >
                <div>
                  <p className="text-sm font-semibold text-land-950 group-hover:text-land-700">
                    {l.name}
                  </p>
                  <p className="text-[0.7rem] text-earth-600">{l.district} District</p>
                </div>
                <span className="rounded-full bg-land-900 px-2.5 py-1 text-[0.65rem] font-semibold text-gold-300">
                  {countByLocationSafe(l.key)} demo listings
                </span>
              </Link>
            ))}
          </div>
        )}
        <div className="gold-hairline" />
        <div className="flex flex-wrap items-center justify-between gap-3 bg-land-950 px-6 py-3 text-[0.7rem] text-ivory/70">
          <span>All listings on LANDORA are illustrative demo inventory.</span>
          <Link to="/properties" className="font-semibold text-gold-300 hover:text-gold-400">
            Browse all properties →
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

function SearchInput({ autoFocus, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return PROPERTIES.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.id.toLowerCase().includes(term) ||
        LOCATIONS.some(
          (l) => l.key === p.locationKey && l.name.toLowerCase().includes(term)
        )
    ).slice(0, 6);
  }, [q]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) {
          navigate(`/properties?q=${encodeURIComponent(q.trim())}`);
          onDone?.();
        }
      }}
      className="relative"
    >
      <div className="flex items-center gap-3 rounded-full border border-gold-500/40 bg-ivory px-5 py-3">
        <IconSearch className="h-5 w-5 text-land-800" />
        <input
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by property name, ID or location — try “Mokila” or “LND-0012”"
          className="w-full bg-transparent text-sm text-land-950 outline-none placeholder:text-earth-400"
          aria-label="Search properties"
        />
        <button
          type="submit"
          className="rounded-full bg-land-900 px-4 py-1.5 text-xs font-semibold text-ivory transition hover:bg-land-700"
        >
          Search
        </button>
      </div>
      {suggestions.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-earth-200 bg-ivory shadow-lift">
          {suggestions.map((p) => (
            <li key={p.id}>
              <Link
                to={`/property/${p.id}`}
                onClick={() => onDone?.()}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-earth-100"
              >
                <img src={p.images[0]} alt="" className="h-10 w-14 rounded-md object-cover" loading="lazy" />
                <span className="flex-1">
                  <span className="block text-sm font-medium text-land-950">{p.name}</span>
                  <span className="block text-[0.7rem] text-earth-600">{p.id} · demo listing</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-land-950/70" onClick={onClose} aria-hidden="true" />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col overflow-y-auto bg-land-950 p-6"
          >
            <div className="flex items-center justify-between">
              <Logo dark />
              <button
                type="button"
                aria-label="Close menu"
                onClick={onClose}
                className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 text-ivory"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6">
              <SearchInput autoFocus onDone={onClose} />
            </div>

            <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile">
              <MobileLink to="/" onClick={onClose}>Home</MobileLink>
              <MobileLink to="/properties" onClick={onClose}>Explore Properties</MobileLink>
              <MobileSection label="Categories">
                {CATEGORIES.map((c) => (
                  <MobileLink key={c.key} to={`/properties?category=${c.key}`} onClick={onClose}>
                    {c.name} · {countByCategory(c.key)}
                  </MobileLink>
                ))}
              </MobileSection>
              <MobileSection label="Locations">
                {LOCATIONS.map((l) => (
                  <MobileLink key={l.key} to={`/locations/${l.key}`} onClick={onClose}>
                    {l.name} · {countByLocationSafe(l.key)}
                  </MobileLink>
                ))}
              </MobileSection>
              <MobileLink to="/locations" onClick={onClose}>All Locations</MobileLink>
              <MobileLink to="/wishlist" onClick={onClose}>Wishlist ({wishlistCount()})</MobileLink>
              <MobileLink to="/compare" onClick={onClose}>Compare</MobileLink>
              <MobileLink to="/cart" onClick={onClose}>Enquiry Cart</MobileLink>
              <MobileLink to="/enquiries" onClick={onClose}>My Enquiries</MobileLink>
              <MobileLink to="/account" onClick={onClose}>Sign In / Register</MobileLink>
              <MobileLink to="/list-property" onClick={onClose}>List Your Property</MobileLink>
              <MobileLink to="/about" onClick={onClose}>About LANDORA</MobileLink>
              <MobileLink to="/contact" onClick={onClose}>Contact</MobileLink>
              <MobileLink to="/privacy" onClick={onClose}>Privacy Policy</MobileLink>
              <MobileLink to="/terms" onClick={onClose}>Terms &amp; Conditions</MobileLink>
            </nav>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function wishlistCount() {
  try {
    return (JSON.parse(window.localStorage.getItem('landora:wishlist') ?? '[]') as string[]).length;
  } catch {
    return 0;
  }
}

function MobileLink({
  to,
  onClick,
  children,
}: {
  to: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="rounded-xl px-4 py-2.5 text-sm font-medium text-ivory/85 transition-colors hover:bg-ivory/10 hover:text-gold-300"
    >
      {children}
    </Link>
  );
}

function MobileSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <p className="px-4 pb-1 text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-gold-400">
        {label}
      </p>
      {children}
    </div>
  );
}
