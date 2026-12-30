import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PROPERTIES, getProperty } from '../data/properties';
import { CATEGORY_BY_KEY, LOCATION_BY_KEY } from '../data/taxonomy';
import { useStore } from '../store/StoreContext';
import { PropertyCard } from '../components/PropertyCard';
import { Badge, MagneticButton, Reveal } from '../components/Primitives';
import {
  IconArrow,
  IconCalendar,
  IconCart,
  IconCheck,
  IconClose,
  IconCompare,
  IconHeart,
  IconPhone,
} from '../components/Icons';
import { cn, formatArea, formatDate, formatPrice, unitLabel } from '../lib/utils';

function PageShell({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-32 sm:px-6 sm:pt-40">
      <Badge>{eyebrow}</Badge>
      <h1 className="font-display mt-3 text-3xl font-semibold text-land-950 sm:text-5xl">{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-earth-600">{intro}</p>}
      <div className="mt-10">{children}</div>
    </div>
  );
}

function EmptyState({
  title,
  blurb,
  icon,
}: {
  title: string;
  blurb: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-earth-200 bg-ivory/70 p-14 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-land-900 text-gold-400">
        {icon}
      </span>
      <h2 className="font-display mt-5 text-2xl font-semibold text-land-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-earth-600">{blurb}</p>
      <Link
        to="/properties"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-land-900 px-6 py-3 text-xs font-semibold tracking-wide text-ivory transition hover:bg-land-700"
      >
        Browse properties <IconArrow className="h-4 w-4" />
      </Link>
    </div>
  );
}

export function WishlistPage() {
  const { wishlist } = useStore();
  const items = wishlist.map(getProperty).filter((p): p is (typeof PROPERTIES)[number] => Boolean(p));

  return (
    <PageShell
      eyebrow="Your shortlist"
      title="Wishlist"
      intro="Saved parcels persist locally in this demo browser session. Jump back into any shortlisted estate in one click."
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<IconHeart className="h-7 w-7" filled />}
          title="Nothing saved yet"
          blurb="Tap the heart icon on any property card to keep it here while you compare options."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p, i) => (
            <PropertyCard key={p.id} property={p} index={i} />
          ))}
        </div>
      )}
    </PageShell>
  );
}

const COMPARE_ROWS: { label: string; get: (p: (typeof PROPERTIES)[number]) => string }[] = [
  { label: 'Price (total)', get: (p) => formatPrice(p.price) },
  { label: 'Rate', get: (p) => `${formatPrice(p.pricePerUnit)} / ${unitLabel(p.unit)}` },
  { label: 'Extent', get: (p) => formatArea(p.area, p.unit) },
  { label: 'Location', get: (p) => LOCATION_BY_KEY[p.locationKey]?.name ?? '—' },
  { label: 'District', get: (p) => LOCATION_BY_KEY[p.locationKey]?.district ?? '—' },
  { label: 'Category', get: (p) => CATEGORY_BY_KEY[p.categoryKey]?.name ?? '—' },
  { label: 'Approach road', get: (p) => `${p.roadFt} ft` },
  { label: 'Water', get: (p) => (p.water ? 'Available' : 'To arrange') },
  { label: 'Electricity', get: (p) => (p.electricity ? 'Available' : 'Not at boundary') },
  { label: 'Gated', get: (p) => (p.gated ? 'Yes' : 'No') },
  { label: 'Facing', get: (p) => p.facing },
  { label: 'Soil', get: (p) => p.soil },
  { label: 'Features', get: (p) => p.features.join(', ') },
  { label: 'Listed', get: (p) => formatDate(p.listedAt) },
  { label: 'Status', get: () => 'DEMO — unverified' },
];

export function ComparePage() {
  const { compare, removeFromCompare, clearCompare, addToCart } = useStore();
  const navigate = useNavigate();
  const items = compare.map(getProperty).filter((p): p is (typeof PROPERTIES)[number] => Boolean(p));

  return (
    <PageShell
      eyebrow="Side by side"
      title="Compare Properties"
      intro="Place up to four parcels next to each other across price, extent, road access, essentials and features."
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<IconCompare className="h-7 w-7" />}
          title="No properties in compare"
          blurb="Use the compare icon on any property card to line up to four listings in this table."
        />
      ) : (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth-600">
              {items.length} of 4 selected
            </p>
            <button
              type="button"
              onClick={clearCompare}
              className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-gold-600 hover:underline"
            >
              Clear all
            </button>
          </div>
          <div className="overflow-x-auto rounded-3xl border border-earth-200 bg-ivory shadow-card">
            <table className="w-full min-w-[46rem] border-collapse text-left">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 w-44 bg-land-950 p-4 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
                    Attribute
                  </th>
                  {items.map((p) => (
                    <th key={p.id} className="min-w-56 border-l border-earth-200 p-4 align-top">
                      <div className="relative">
                        <button
                          type="button"
                          aria-label={`Remove ${p.name} from compare`}
                          onClick={() => removeFromCompare(p.id)}
                          className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-full border border-earth-200 text-earth-600 transition hover:border-land-900 hover:text-land-900"
                        >
                          <IconClose className="h-4 w-4" />
                        </button>
                        <img src={p.images[0]} alt={p.name} loading="lazy" className="h-24 w-full rounded-xl object-cover" />
                        <Link
                          to={`/property/${p.id}`}
                          className="font-display mt-3 block pr-9 text-left text-base font-semibold leading-snug text-land-950 hover:text-land-700"
                        >
                          {p.name}
                        </Link>
                        <span className="mt-1 block text-[0.65rem] uppercase tracking-[0.18em] text-earth-400">
                          {p.id} · demo
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row, ri) => (
                  <tr key={row.label} className={ri % 2 === 0 ? 'bg-earth-100/50' : ''}>
                    <th scope="row" className="sticky left-0 z-10 bg-inherit p-4 text-left text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-earth-600">
                      {row.label}
                    </th>
                    {items.map((p) => (
                      <td key={p.id} className="border-l border-earth-200 p-4 text-xs font-medium text-land-950">
                        {row.get(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                items.forEach((p) => addToCart(p.id));
                navigate('/cart');
              }}
              className="inline-flex items-center gap-2 rounded-full bg-land-900 px-6 py-3 text-xs font-semibold text-ivory transition hover:bg-land-700"
            >
              <IconCart className="h-4 w-4" /> Send compared properties to enquiry cart
            </button>
          </div>
        </div>
      )}
    </PageShell>
  );
}

export function CartPage() {
  const { cart, removeFromCart, clearCart, addEnquiry, toast } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const items = cart.map(getProperty).filter((p): p is (typeof PROPERTIES)[number] => Boolean(p));

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') ?? '').trim() || 'Guest visitor';
    const phone = String(fd.get('phone') ?? '').trim() || '—';
    const email = String(fd.get('email') ?? '').trim();
    const message = String(fd.get('message') ?? '').trim();
    items.forEach((p) =>
      addEnquiry({
        propertyId: p.id,
        propertyName: p.name,
        type: 'enquiry',
        name,
        phone,
        email: email || undefined,
        message: message || undefined,
      })
    );
    clearCart();
    setSubmitted(true);
    toast('Enquiry bundle submitted (demo)');
  };

  if (submitted) {
    return (
      <PageShell eyebrow="Confirmation" title="Enquiries submitted">
        <div className="rounded-3xl border border-gold-500/50 bg-gold-500/5 p-12 text-center">
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 16 }}
            className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-land-900 text-gold-400"
          >
            <IconCheck className="h-7 w-7" />
          </motion.span>
          <h2 className="font-display mt-5 text-2xl font-semibold text-land-950">
            Thank you — your enquiry bundle was received
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-earth-600">
            An advisory desk associate would typically respond within one working day. In this demo
            your submissions live only in My Enquiries.
          </p>
          <Link
            to="/enquiries"
            className="mt-6 inline-flex rounded-full bg-land-900 px-6 py-3 text-xs font-semibold text-ivory transition hover:bg-land-700"
          >
            View My Enquiries
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      eyebrow="Enquiry cart"
      title="Enquire about shortlisted land"
      intro="LANDORA is an enquiry marketplace — never a checkout store. Bundle properties, share contact details once, and our desk takes it forward."
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<IconCart className="h-7 w-7" />}
          title="Your enquiry cart is empty"
          blurb="Add properties from any card or detail page, then submit a single bundled enquiry."
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            {items.map((p) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-earth-200 bg-ivory p-4 shadow-card"
              >
                <img src={p.images[0]} alt={p.name} loading="lazy" className="h-20 w-28 rounded-xl object-cover" />
                <div className="min-w-40 flex-1">
                  <Link to={`/property/${p.id}`} className="font-display text-base font-semibold text-land-950 hover:text-land-700">
                    {p.name}
                  </Link>
                  <p className="mt-1 text-[0.7rem] text-earth-600">
                    {p.id} · {LOCATION_BY_KEY[p.locationKey]?.name} · {formatArea(p.area, p.unit)} · {formatPrice(p.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(p.id)}
                  aria-label={`Remove ${p.name}`}
                  className="grid h-9 w-9 place-items-center rounded-full border border-earth-200 text-earth-600 transition hover:border-land-900 hover:text-land-900"
                >
                  <IconClose className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
            <button
              type="button"
              onClick={clearCart}
              className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-gold-600 hover:underline"
            >
              Clear cart
            </button>
          </div>

          <form onSubmit={submit} className="h-fit rounded-3xl border border-earth-200 bg-ivory p-7 shadow-card lg:sticky lg:top-28">
            <h2 className="font-display text-xl font-semibold text-land-950">Shared contact details</h2>
            <p className="mt-1 text-xs text-earth-600">One submission covers all {items.length} properties.</p>
            <div className="mt-5 grid gap-4">
              <label className="block">
                <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Full name</span>
                <input name="name" required className="input" placeholder="Your name" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Phone</span>
                <input name="phone" required className="input" placeholder="+91" inputMode="tel" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Email (optional)</span>
                <input name="email" type="email" className="input" placeholder="you@example.com" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Message (optional)</span>
                <textarea name="message" rows={3} className="input resize-none" placeholder="Preferred visit window, budget notes…" />
              </label>
              <MagneticButton type="submit" variant="gold" className="w-full">
                Submit {items.length} enquiries
              </MagneticButton>
              <p className="text-center text-[0.62rem] leading-relaxed text-earth-400">
                Demonstration only — submissions stay in your browser’s local storage and no
                payment is ever requested on LANDORA.
              </p>
            </div>
          </form>
        </div>
      )}
    </PageShell>
  );
}

export function MyEnquiriesPage() {
  const { enquiries } = useStore();
  const typeLabel: Record<string, string> = {
    callback: 'Callback request',
    visit: 'Site visit',
    enquiry: 'General enquiry',
    listing: 'Listing request',
    contact: 'Contact message',
  };

  return (
    <PageShell
      eyebrow="Your dashboard"
      title="My Enquiries"
      intro="Every callback, site-visit and bundled enquiry submitted in this demo session, newest first."
    >
      {enquiries.length === 0 ? (
        <EmptyState
          icon={<IconPhone className="h-7 w-7" />}
          title="No enquiries yet"
          blurb="Request a callback or schedule a site visit from any property page — submissions will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-earth-200 bg-ivory shadow-card">
          <table className="w-full min-w-[48rem] text-left">
            <thead>
              <tr className="bg-land-950 text-gold-400">
                {['Ref', 'Property', 'Type', 'Submitted by', 'Phone', 'Note', 'Status', 'Date'].map((h) => (
                  <th key={h} className="p-4 text-[0.62rem] font-semibold uppercase tracking-[0.18em]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {enquiries.map((e, i) => (
                <tr key={e.id} className={i % 2 === 0 ? 'bg-earth-100/40' : ''}>
                  <td className="p-4 text-[0.7rem] font-semibold text-earth-600">{e.id}</td>
                  <td className="p-4 text-xs font-semibold text-land-950">
                    {e.propertyId ? (
                      <Link to={`/property/${e.propertyId}`} className="hover:text-land-700">
                        {e.propertyName}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="p-4 text-xs text-earth-600">{typeLabel[e.type] ?? e.type}</td>
                  <td className="p-4 text-xs text-earth-600">{e.name}</td>
                  <td className="p-4 text-xs text-earth-600">{e.phone}</td>
                  <td className="max-w-56 p-4 text-xs text-earth-600">{e.message ?? '—'}</td>
                  <td className="p-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-land-900/10 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-wide text-land-800">
                      <IconCheck className="h-3 w-3" /> {e.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-earth-600">{formatDate(e.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageShell>
  );
}

export function AccountPage() {
  const { user, signIn, signOut, wishlist, compare, cart, enquiries } = useStore();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    signIn({
      name: String(fd.get('name') ?? '').trim() || 'LANDORA Member',
      email: String(fd.get('email') ?? '').trim() || 'member@landora.demo',
    });
  };

  if (user) {
    return (
      <PageShell eyebrow="Member area" title={`Welcome, ${user.name}`}>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="rounded-3xl border border-earth-200 bg-ivory p-7 shadow-card">
            <p className="font-display text-2xl font-semibold text-land-950">{user.name}</p>
            <p className="mt-1 text-xs text-earth-600">{user.email} · demo member</p>
            <div className="gold-hairline my-6" />
            <dl className="grid grid-cols-2 gap-3">
              <Stat k="Wishlist" v={String(wishlist.length)} />
              <Stat k="Compare" v={String(compare.length)} />
              <Stat k="Enquiry cart" v={String(cart.length)} />
              <Stat k="Enquiries" v={String(enquiries.length)} />
            </dl>
            <div className="mt-7 grid gap-2">
              <Link to="/wishlist" className="rounded-full border border-land-900/25 px-5 py-2.5 text-center text-xs font-semibold text-land-900 transition hover:bg-land-900 hover:text-ivory">
                Open wishlist
              </Link>
              <Link to="/enquiries" className="rounded-full border border-land-900/25 px-5 py-2.5 text-center text-xs font-semibold text-land-900 transition hover:bg-land-900 hover:text-ivory">
                My enquiries
              </Link>
              <button type="button" onClick={signOut} className="rounded-full bg-land-900 px-5 py-2.5 text-xs font-semibold text-ivory transition hover:bg-land-700">
                Sign out (demo)
              </button>
            </div>
          </div>
          <div className="rounded-3xl border border-earth-200 bg-land-950 p-7 text-ivory shadow-card">
            <h2 className="font-display text-xl font-semibold text-gold-300">Saved activity</h2>
            <ul className="mt-5 space-y-3">
              {wishlist.slice(0, 5).map((id) => {
                const p = getProperty(id);
                if (!p) return null;
                return (
                  <li key={id} className="flex items-center gap-3">
                    <IconHeart className="h-4 w-4 shrink-0 text-gold-400" filled />
                    <Link to={`/property/${id}`} className="text-xs text-ivory/80 hover:text-gold-300">
                      {p.name}
                    </Link>
                  </li>
                );
              })}
              {wishlist.length === 0 && (
                <li className="flex items-center gap-3 text-xs text-ivory/60">
                  <IconCalendar className="h-4 w-4 text-gold-400" /> No saved properties yet.
                </li>
              )}
            </ul>
            <p className="mt-6 text-[0.65rem] leading-relaxed text-ivory/50">
              Demo account: credentials are never sent anywhere and membership resets only when
              local storage is cleared.
            </p>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      eyebrow="Membership"
      title="Sign in to LANDORA"
      intro="A demonstration member area. Registering stores a local profile so your wishlist, compare list and enquiries carry across visits on this device."
    >
      <Reveal>
        <div className="mx-auto max-w-md rounded-3xl border border-earth-200 bg-ivory p-8 shadow-card">
          <div className="mb-6 grid grid-cols-2 rounded-full bg-earth-100 p-1">
            {(['signin', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  'rounded-full py-2 text-xs font-semibold tracking-wide transition-colors',
                  mode === m ? 'bg-land-900 text-ivory' : 'text-earth-600 hover:text-land-950'
                )}
              >
                {m === 'signin' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>
          <form className="grid gap-4" onSubmit={submit}>
            {mode === 'register' && (
              <label className="block">
                <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Full name</span>
                <input name="name" required className="input" placeholder="Your name" />
              </label>
            )}
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Email</span>
              <input name="email" type="email" required className="input" placeholder="you@example.com" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Password</span>
              <input name="password" type="password" required minLength={4} className="input" placeholder="••••••••" />
            </label>
            <MagneticButton type="submit" variant="gold" className="w-full">
              {mode === 'signin' ? 'Sign in' : 'Create demo account'}
            </MagneticButton>
            <p className="text-center text-[0.62rem] leading-relaxed text-earth-400">
              Demo authentication — credentials never leave this browser and are not validated
              against any server.
            </p>
          </form>
        </div>
      </Reveal>
    </PageShell>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-earth-100/70 p-3 text-center">
      <dt className="text-[0.6rem] uppercase tracking-[0.14em] text-earth-400">{k}</dt>
      <dd className="mt-0.5 font-display text-xl font-semibold text-land-950">{v}</dd>
    </div>
  );
}
