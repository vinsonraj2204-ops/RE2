import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import { CATEGORY_BY_KEY, LOCATION_BY_KEY } from '../data/taxonomy';
import { formatArea, formatPrice, imgFallback, unitLabel } from '../lib/utils';
import { IconCalendar, IconCheck, IconClose, IconPhone } from './Icons';
import { Badge } from './Primitives';

function Shell({
  onClose,
  children,
  labelledBy,
  wide = false,
}: {
  onClose: () => void;
  children: React.ReactNode;
  labelledBy: string;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div
        className="absolute inset-0 bg-land-950/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 30, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={
          wide
            ? 'relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl bg-ivory shadow-lift sm:rounded-3xl'
            : 'relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-ivory shadow-lift sm:rounded-3xl'
        }
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function QuickViewModal() {
  const { quickView, closeQuickView, addToCart, toggleWishlist, wishlist, openEnquiry } =
    useStore();
  const property = quickView;

  return (
    <AnimatePresence>
      {property && (
        <Shell onClose={closeQuickView} labelledBy="qv-title" wide>
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-[4/3] overflow-hidden shimmer md:aspect-auto md:h-full">
              <img
                src={property.images[0]}
                alt={property.imageAlt[0] ?? `${property.name} — illustrative land photography`}
                loading="lazy"
                decoding="async"
                onError={imgFallback(property.fallbackImages[0])}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-land-950/50 to-transparent md:bg-gradient-to-r" />
              <div className="absolute left-4 top-4 flex gap-1.5">
                <Badge tone="ivory">{CATEGORY_BY_KEY[property.categoryKey]?.short}</Badge>
                <Badge tone="gold">DEMO</Badge>
              </div>
            </div>
            <div className="relative p-6 sm:p-8">
              <button
                type="button"
                onClick={closeQuickView}
                aria-label="Close quick view"
                className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-earth-200 text-earth-600 transition-colors hover:border-land-900 hover:text-land-900"
              >
                <IconClose className="h-4 w-4" />
              </button>
              <h2 id="qv-title" className="font-display pr-10 text-2xl font-semibold text-land-950">
                {property.name}
              </h2>
              <p className="mt-1 text-xs font-medium text-earth-600">
                {LOCATION_BY_KEY[property.locationKey]?.name}, Hyderabad · {property.id}
              </p>
              <p className="font-display mt-4 text-3xl font-semibold text-land-800">
                {formatPrice(property.price)}
                <span className="ml-2 align-middle text-xs font-body font-medium tracking-wide text-earth-600">
                  {formatPrice(property.pricePerUnit)} / {unitLabel(property.unit)}
                </span>
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <Row k="Total Area" v={formatArea(property.area, property.unit)} />
                <Row k="Approach Road" v={`${property.roadFt} ft`} />
                <Row k="Facing" v={property.facing} />
                <Row k="Soil" v={property.soil} />
                <Row k="Water" v={property.water ? 'Available' : 'To be arranged'} />
                <Row k="Electricity" v={property.electricity ? 'Available' : 'Not at boundary'} />
              </dl>
              <p className="mt-5 line-clamp-4 text-sm leading-relaxed text-earth-600">
                {property.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  to={`/property/${property.id}`}
                  onClick={closeQuickView}
                  className="rounded-full bg-land-900 px-5 py-2.5 text-xs font-semibold text-ivory transition-colors hover:bg-land-700"
                >
                  Full Details
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(property.id);
                  }}
                  className="rounded-full border border-land-900/25 px-5 py-2.5 text-xs font-semibold text-land-900 transition-colors hover:bg-land-900 hover:text-ivory"
                >
                  Add to Enquiry Cart
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(property.id)}
                  className="rounded-full border border-gold-500/50 px-5 py-2.5 text-xs font-semibold text-gold-600 transition-colors hover:bg-gold-500 hover:text-land-950"
                >
                  {wishlist.includes(property.id) ? 'Wishlisted ♥' : 'Wishlist'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeQuickView();
                    openEnquiry(property, 'callback');
                  }}
                  className="rounded-full border border-land-900/25 px-5 py-2.5 text-xs font-semibold text-land-900 transition-colors hover:bg-land-900 hover:text-ivory"
                >
                  Request Callback
                </button>
              </div>
            </div>
          </div>
        </Shell>
      )}
    </AnimatePresence>
  );
}

const ENQUIRY_COPY = {
  callback: {
    title: 'Request a Callback',
    blurb: 'Share your contact preference and a LANDORA advisor will call you back.',
    cta: 'Request Callback',
    icon: <IconPhone className="h-4 w-4" />,
  },
  visit: {
    title: 'Schedule a Site Visit',
    blurb: 'Pick a preferred date and our field team will coordinate a guided visit.',
    cta: 'Schedule Visit',
    icon: <IconCalendar className="h-4 w-4" />,
  },
  enquiry: {
    title: 'Enquire About This Property',
    blurb: 'Send a message about pricing, documentation or parcel boundaries.',
    cta: 'Send Enquiry',
    icon: <IconCheck className="h-4 w-4" />,
  },
} as const;

export function EnquiryModal() {
  const { enquiryTarget, closeEnquiry, addEnquiry, toast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDone(false);
    setName('');
    setPhone('');
    setEmail('');
    setDate('');
    setMessage('');
  }, [enquiryTarget]);

  const copy = enquiryTarget ? ENQUIRY_COPY[enquiryTarget.mode] : ENQUIRY_COPY.enquiry;
  const mode = enquiryTarget?.mode ?? 'enquiry';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryTarget) return;
    addEnquiry({
      propertyId: enquiryTarget.property.id,
      propertyName: enquiryTarget.property.name,
      type: mode,
      name: name.trim() || 'Guest visitor',
      phone: phone.trim() || '—',
      email: email.trim() || undefined,
      message: [date && mode === 'visit' ? `Preferred date: ${date}` : '', message.trim()]
        .filter(Boolean)
        .join(' · ') || undefined,
    });
    setDone(true);
    toast('Enquiry received (demo) — see My Enquiries');
  };

  return (
    <AnimatePresence>
      {enquiryTarget && (
        <Shell onClose={closeEnquiry} labelledBy="eq-title">
          <div className="p-6 sm:p-8">
            <button
              type="button"
              onClick={closeEnquiry}
              aria-label="Close enquiry form"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-earth-200 text-earth-600 transition-colors hover:border-land-900 hover:text-land-900"
            >
              <IconClose className="h-4 w-4" />
            </button>

            {!done ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-land-900 text-gold-400">
                    {copy.icon}
                  </span>
                  <div>
                    <h2 id="eq-title" className="font-display text-2xl font-semibold text-land-950">
                      {copy.title}
                    </h2>
                    <p className="text-[0.7rem] uppercase tracking-[0.2em] text-gold-600">
                      {enquiryTarget.property.id} · DEMO listing
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-earth-600">{copy.blurb}</p>

                <form className="mt-6 grid gap-4" onSubmit={submit}>
                  <Field label="Full name">
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input"
                      placeholder="Your name"
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Phone">
                      <input
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="input"
                        placeholder="+91"
                        inputMode="tel"
                      />
                    </Field>
                    <Field label="Email (optional)">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input"
                        placeholder="you@example.com"
                      />
                    </Field>
                  </div>
                  {mode === 'visit' && (
                    <Field label="Preferred date">
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="input"
                      />
                    </Field>
                  )}
                  <Field label="Message (optional)">
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="input resize-none"
                      placeholder="Anything specific you would like to know?"
                    />
                  </Field>
                  <button
                    type="submit"
                    className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 px-7 py-3 text-sm font-semibold text-land-950 shadow-card transition hover:brightness-105"
                  >
                    {copy.cta}
                  </button>
                  <p className="text-center text-[0.65rem] leading-relaxed text-earth-400">
                    Demonstration form. No data leaves your browser; submissions are stored locally
                    and never shared with any seller.
                  </p>
                </form>
              </>
            ) : (
              <div className="py-6 text-center">
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 16 }}
                  className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-land-900 text-gold-400"
                >
                  <IconCheck className="h-7 w-7" />
                </motion.span>
                <h2 className="font-display mt-4 text-2xl font-semibold text-land-950">
                  Enquiry received
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-earth-600">
                  Thank you, {name.trim() || 'guest'}. Your {mode === 'visit' ? 'site visit request' : mode === 'callback' ? 'callback request' : 'enquiry'} for{' '}
                  {enquiryTarget.property.name} has been recorded in this demo session.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/enquiries"
                    onClick={closeEnquiry}
                    className="rounded-full bg-land-900 px-6 py-2.5 text-xs font-semibold text-ivory transition hover:bg-land-700"
                  >
                    View My Enquiries
                  </Link>
                  <button
                    type="button"
                    onClick={closeEnquiry}
                    className="rounded-full border border-land-900/25 px-6 py-2.5 text-xs font-semibold text-land-900 transition hover:bg-land-900 hover:text-ivory"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </div>
        </Shell>
      )}
    </AnimatePresence>
  );
}

export function Lightbox({
  images,
  index,
  onClose,
  onNavigate,
  caption,
}: {
  images: string[];
  index: number;
  onClose: () => void;
  onNavigate: (i: number) => void;
  caption: string;
}) {
  const total = images.length;
  const prev = useMemo(() => (index - 1 + total) % total, [index, total]);
  const next = useMemo(() => (index + 1) % total, [index, total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate(prev);
      if (e.key === 'ArrowRight') onNavigate(next);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onNavigate, prev, next]);

  return (
    <motion.div
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-land-950/92 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.img
        key={images[index]}
        src={images[index]}
        alt={caption}
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="max-h-[76vh] w-full max-w-5xl rounded-2xl object-contain shadow-lift"
        onClick={(e) => e.stopPropagation()}
      />
      <p className="mt-4 text-xs tracking-[0.2em] text-gold-300 uppercase">{caption}</p>
      <div className="mt-3 flex items-center gap-4">
        <button
          type="button"
          aria-label="Previous image"
          className="rounded-full border border-ivory/30 px-4 py-2 text-xs text-ivory transition hover:bg-ivory hover:text-land-950"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(prev);
          }}
        >
          Prev
        </button>
        <span className="text-xs text-ivory/70">
          {index + 1} / {total}
        </span>
        <button
          type="button"
          aria-label="Next image"
          className="rounded-full border border-ivory/30 px-4 py-2 text-xs text-ivory transition hover:bg-ivory hover:text-land-950"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(next);
          }}
        >
          Next
        </button>
      </div>
      <button
        type="button"
        aria-label="Close gallery"
        onClick={onClose}
        className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full border border-ivory/30 text-ivory transition hover:bg-ivory hover:text-land-950"
      >
        <IconClose className="h-5 w-5" />
      </button>
    </motion.div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-earth-600">
        {label}
      </span>
      {children}
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-earth-100/70 px-3 py-2">
      <dt className="text-[0.6rem] uppercase tracking-[0.14em] text-earth-400">{k}</dt>
      <dd className="mt-0.5 text-xs font-semibold text-land-950">{v}</dd>
    </div>
  );
}
