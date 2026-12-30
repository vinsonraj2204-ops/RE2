import { Link, useNavigate } from 'react-router-dom';
import { PROPERTIES } from '../data/properties';
import { CATEGORIES, LOCATIONS } from '../data/taxonomy';
import { PHOTO_CREDITS, SITE_PHOTO } from '../data/photoAssets';
import { imgFallback } from '../lib/utils';
import { useStore } from '../store/StoreContext';
import { AnimatedPrice, Badge, MagneticButton, Reveal, SectionHeading, Tilt } from '../components/Primitives';
import { IconArrow, IconCheck, IconLocation } from '../components/Icons';
import { formatPrice } from '../lib/utils';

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

export function AboutPage() {
  const stats = [
    { label: 'Demo listings', value: PROPERTIES.length },
    { label: 'Location collections', value: LOCATIONS.length },
    { label: 'Curated categories', value: CATEGORIES.length },
  ];
  const portfolioValue = PROPERTIES.reduce((a, p) => a + p.price, 0);

  return (
    <div>
      <section className="relative overflow-hidden bg-land-950">
        <img
          src={SITE_PHOTO.about?.src ?? '/img/prop-36-a.svg'}
          alt="Illustrative countryside photography for the LANDORA story"
          onError={imgFallback('/img/prop-36-a.svg')}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-36 sm:px-6 sm:pt-44">
          <Badge tone="gold">About LANDORA</Badge>
          <h1 className="font-display mt-4 max-w-3xl text-4xl font-semibold leading-tight text-ivory sm:text-6xl">
            A marketplace shaped like the land it celebrates.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory/75 sm:text-base">
            LANDORA imagines how land commerce around Hyderabad should feel: cinematic discovery,
            honest data, comparison-first tooling and advisory conversations instead of pressure.
            This build is a complete front-end showcase — every listing is illustrative.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08}>
            <div className="rounded-2xl border border-earth-200 bg-ivory p-7 text-center shadow-card">
              <p className="font-display text-4xl font-semibold text-land-800">{s.value}</p>
              <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-earth-600">{s.label}</p>
            </div>
          </Reveal>
        ))}
        <Reveal delay={0.24} className="sm:col-span-3">
          <div className="rounded-2xl border border-gold-500/40 bg-gradient-to-r from-land-900 to-land-950 p-8 text-center shadow-card">
            <AnimatedPrice value={portfolioValue} format={formatPrice} className="font-display text-5xl font-semibold text-gold-300" />
            <p className="mt-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ivory/60">
              Combined demo portfolio value across all collections
            </p>
          </div>
        </Reveal>
      </section>

      <section className="bg-earth-100/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="What we stand for"
            title="Four commitments behind every parcel we curate"
            subtitle="Applied here as demo principles; in production they would govern how LANDORA vets listings and serves buyers."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { t: 'Cinematic clarity', d: 'Large-format visuals, honest specification tables and maps that respect the buyer’s intelligence.' },
              { t: 'Comparison first', d: 'Wishlist, compare and enquiry-cart tooling so decisions are made side by side, never in isolation.' },
              { t: 'No pressure commerce', d: 'Enquiry-led flows instead of checkout pressure — land is a considered purchase, not a cart item.' },
              { t: 'Countryside respect', d: 'Farmland and farm estates presented with agrarian context, soils, water and road access data.' },
            ].map((v, i) => (
              <Reveal key={v.t} delay={i * 0.07}>
                <div className="h-full rounded-2xl border border-earth-200 bg-ivory p-6 shadow-card">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-land-900 text-gold-400">
                    <IconCheck className="h-5 w-5" />
                  </span>
                  <h3 className="font-display mt-4 text-lg font-semibold text-land-950">{v.t}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-earth-600">{v.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Our journey" title="The LANDORA story arc" />
        <ol className="mt-10 space-y-6 border-l-2 border-gold-500/50 pl-6">
          {[
            { y: 'Chapter 01', t: 'A city growing outward', d: 'Hyderabad’s rings pushed demand into Mokila, Chevella and Adibatla; discovery stayed fragmented across brokers and portals.' },
            { y: 'Chapter 02', t: 'Designing for land, not apartments', d: 'LANDORA rethinks the property page for acreage, soil, road width and water — the details land buyers actually weigh.' },
            { y: 'Chapter 03', t: 'A commerce-grade toolkit', d: 'Wishlist, compare, enquiry cart and dashboards give buyers a full shortlisting journey without any payment flow.' },
            { y: 'Chapter 04', t: 'This showcase', d: 'Fifty-six demo listings, twelve location collections and eight shopping categories, all generated from one local dataset.' },
          ].map((c, i) => (
            <Reveal key={c.y} delay={i * 0.06}>
              <li className="relative rounded-2xl border border-earth-200 bg-ivory p-6 shadow-card">
                <span className="absolute -left-[2.42rem] top-8 h-3 w-3 rounded-full bg-gold-500 ring-4 ring-ivory" />
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-gold-600">{c.y}</p>
                <h3 className="font-display mt-1.5 text-lg font-semibold text-land-950">{c.t}</h3>
                <p className="mt-2 text-xs leading-relaxed text-earth-600">{c.d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="relative overflow-hidden bg-land-950 py-16">
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold text-ivory sm:text-4xl">
              Discover land. Own possibilities.
            </h2>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <MagneticButton variant="gold" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                Back to the top
              </MagneticButton>
              <Link to="/properties" className="inline-flex items-center gap-2 rounded-full border border-ivory/40 px-7 py-3 text-sm font-semibold text-ivory transition hover:bg-ivory hover:text-land-950">
                Explore inventory <IconArrow className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { addEnquiry, toast } = useStore();

  return (
    <PageShell
      eyebrow="Say hello"
      title="Contact LANDORA"
      intro="A demonstration contact desk. Submissions are recorded locally and never delivered to any third party."
    >
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <form
          className="rounded-3xl border border-earth-200 bg-ivory p-8 shadow-card"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            addEnquiry({
              type: 'contact',
              name: String(fd.get('name') ?? '').trim() || 'Guest visitor',
              phone: String(fd.get('phone') ?? '').trim() || '—',
              email: String(fd.get('email') ?? '').trim() || undefined,
              message: String(fd.get('message') ?? '').trim() || undefined,
            });
            toast('Message recorded (demo) — see My Enquiries');
            (e.target as HTMLFormElement).reset();
          }}
        >
          <h2 className="font-display text-2xl font-semibold text-land-950">Send a message</h2>
          <div className="mt-6 grid gap-4">
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Full name</span>
              <input name="name" required className="input" placeholder="Your name" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Phone</span>
                <input name="phone" required className="input" placeholder="+91" inputMode="tel" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Email</span>
                <input name="email" type="email" className="input" placeholder="you@example.com" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Message</span>
              <textarea name="message" rows={4} required className="input resize-none" placeholder="How can the desk help?" />
            </label>
            <MagneticButton type="submit" variant="gold" className="w-full">
              Send message
            </MagneticButton>
          </div>
        </form>

        <div className="space-y-4">
          {[
            { t: 'Advisory desk (demo)', lines: ['landora.desk@example.demo', '+91 98••• ••000', 'Mon–Sat, 9:30 am – 7:00 pm IST'] },
            { t: 'Studio address (illustrative)', lines: ['LANDORA Land Atelier', 'Road No. 12, Banjara Hills', 'Hyderabad, Telangana 500034'] },
            { t: 'Field visits', lines: ['Guided site visits across all 12 demo corridors', 'Scheduled via any property page']} ,
          ].map((c) => (
            <div key={c.t} className="rounded-2xl border border-earth-200 bg-ivory p-6 shadow-card">
              <h3 className="font-display text-lg font-semibold text-land-950">{c.t}</h3>
              <ul className="mt-3 space-y-1.5 text-xs text-earth-600">
                {c.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          ))}
          <div className="overflow-hidden rounded-2xl border border-earth-200 shadow-card">
            <img
              src={SITE_PHOTO.contact?.src ?? '/img/prop-45-b.svg'}
              alt="Illustrative Hyderabad countryside photography (Unsplash stock)"
              loading="lazy"
              onError={imgFallback('/img/prop-45-b.svg')}
              className="h-48 w-full object-cover"
            />
            <p className="flex items-center gap-2 bg-ivory p-4 text-xs text-earth-600">
              <IconLocation className="h-4 w-4 text-gold-600" />
              Serving Hyderabad’s Ranga Reddy and Sangareddy corridors (demo).
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export function ListPropertyPage() {
  const { addEnquiry, toast } = useStore();
  const navigate = useNavigate();

  return (
    <PageShell
      eyebrow="Landowners"
      title="List Your Property on LANDORA"
      intro="Share the parcel basics and our curation desk would walk you through packaging, photography and advisory positioning. This demo form records a listing request locally."
    >
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <form
          className="rounded-3xl border border-earth-200 bg-ivory p-8 shadow-card"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            addEnquiry({
              type: 'listing',
              propertyName: `${String(fd.get('location') ?? 'Hyderabad')} — ${String(fd.get('category') ?? 'Land')} listing request`,
              name: String(fd.get('name') ?? '').trim() || 'Guest visitor',
              phone: String(fd.get('phone') ?? '').trim() || '—',
              email: String(fd.get('email') ?? '').trim() || undefined,
              message: `${String(fd.get('area') ?? '')} ${String(fd.get('unit') ?? '')} · expected ${String(fd.get('price') ?? '')}`.trim(),
            });
            toast('Listing request recorded (demo)');
            navigate('/enquiries');
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Owner name</span>
              <input name="name" required className="input" placeholder="Your name" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Phone</span>
              <input name="phone" required className="input" placeholder="+91" inputMode="tel" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Email</span>
              <input name="email" type="email" className="input" placeholder="you@example.com" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Location</span>
              <select name="location" className="input" required defaultValue="">
                <option value="" disabled>Select location</option>
                {LOCATIONS.map((l) => (
                  <option key={l.key} value={l.name}>{l.name}</option>
                ))}
                <option value="Other">Other Hyderabad corridor</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Category</span>
              <select name="category" className="input" required defaultValue="">
                <option value="" disabled>Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.name}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Land extent</span>
              <input name="area" required className="input" placeholder="e.g. 6" inputMode="numeric" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Unit</span>
              <select name="unit" className="input" defaultValue="Acres">
                <option>Acres</option>
                <option>Square yards</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-earth-600">Expected price</span>
              <input name="price" required className="input" placeholder="e.g. ₹85 L per acre" />
            </label>
          </div>
          <MagneticButton type="submit" variant="gold" className="mt-6 w-full">
            Submit listing request
          </MagneticButton>
          <p className="mt-4 text-center text-[0.62rem] leading-relaxed text-earth-400">
            Demo form only. LANDORA does not verify ownership, approvals or availability, and never
            charges listing fees or simulates property sales.
          </p>
        </form>

        <div className="space-y-4">
          <Tilt intensity={6}>
            <div className="overflow-hidden rounded-3xl border border-earth-200 shadow-card">
              <img
                src={SITE_PHOTO.listing?.src ?? '/img/prop-50-a.svg'}
                alt="Illustrative farmland photography representing a LANDORA listing"
                loading="lazy"
                onError={imgFallback('/img/prop-50-a.svg')}
                className="h-56 w-full object-cover"
              />
              <div className="bg-ivory p-6">
                <h3 className="font-display text-lg font-semibold text-land-950">Why list with LANDORA</h3>
                <ul className="mt-3 space-y-2 text-xs text-earth-600">
                  {[
                    'Cinematic presentation tuned per category',
                    'Comparison-ready specification pages',
                    'Enquiry routing instead of cold calls',
                    'Curation desk guidance on packaging',
                  ].map((l) => (
                    <li key={l} className="flex items-start gap-2">
                      <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" /> {l}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Tilt>
          <div className="rounded-2xl border border-gold-500/50 bg-gold-500/5 p-6">
            <p className="text-xs leading-relaxed text-earth-600">
              Listings on this demonstration platform are fictional. No ownership records, approvals
              or seller identities are represented, and submitting this form creates no obligation
              of any kind.
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export function PhotoCreditsPage() {
  return (
    <PageShell
      eyebrow="Licensing"
      title="Photography Credits"
      intro="Every photograph bundled with LANDORA comes from Unsplash and is used under the Unsplash Licence (free commercial use, no attribution required — credited here as a courtesy). Images are illustrative category and regional photography, not photographs of any listed property or of the named Hyderabad locations."
    >
      <div className="overflow-x-auto rounded-3xl border border-earth-200 bg-ivory shadow-card">
        <table className="w-full min-w-[44rem] text-left">
          <thead>
            <tr className="bg-land-950 text-gold-400">
              {['File', 'Photographer', 'Unsplash page', 'Depicts'].map((h) => (
                <th key={h} className="p-4 text-[0.62rem] font-semibold uppercase tracking-[0.18em]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PHOTO_CREDITS.map((c, i) => (
              <tr key={c.file} className={i % 2 === 0 ? 'bg-earth-100/40' : ''}>
                <td className="p-4 text-[0.7rem] font-semibold text-earth-600">{c.file}</td>
                <td className="p-4 text-xs font-semibold text-land-950">{c.photographer}</td>
                <td className="p-4 text-xs">
                  <a
                    href={c.page}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-gold-600 underline underline-offset-2 hover:text-gold-500"
                  >
                    View source
                  </a>
                </td>
                <td className="max-w-64 p-4 text-xs text-earth-600">{c.alt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}

function LegalShell({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string[] }[] }) {
  return (
    <PageShell eyebrow="Legal" title={title} intro={`Demonstration policy copy · last updated ${updated}.`}>
      <div className="max-w-3xl space-y-8">
        {sections.map((s) => (
          <Reveal key={s.h}>
            <section className="rounded-2xl border border-earth-200 bg-ivory p-6 shadow-card">
              <h2 className="font-display text-xl font-semibold text-land-950">{s.h}</h2>
              {s.p.map((p) => (
                <p key={p.slice(0, 24)} className="mt-3 text-xs leading-relaxed text-earth-600">{p}</p>
              ))}
            </section>
          </Reveal>
        ))}
      </div>
    </PageShell>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        {
          h: 'Local-only storage',
          p: [
            'This demonstration stores your wishlist, compare list, enquiry cart, enquiries, recently viewed properties and demo member profile in your browser’s local storage. Nothing is transmitted to a server.',
            'Clearing site data removes every saved preference instantly.',
          ],
        },
        {
          h: 'No payment or personal data processing',
          p: [
            'LANDORA’s demo marketplace never requests payment details and does not process, sell or share personal data with any third party.',
            'Contact forms, callback requests and site-visit bookings exist only to demonstrate interface behaviour.',
          ],
        },
        {
          h: 'Illustrative content',
          p: [
            'All property listings, prices, counts, consultant identities, phone fragments and distances are fictional demo values generated locally in code.',
            'No real ownership, approval or availability claims are made anywhere on this site.',
          ],
        },
        {
          h: 'Your choices',
          p: [
            'You may clear local storage at any time from your browser settings to erase all demo session data.',
          ],
        },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <LegalShell
      title="Terms & Conditions"
      updated="December 2026"
      sections={[
        {
          h: 'Demonstration platform',
          p: [
            'LANDORA is a front-end showcase. Nothing here constitutes an offer, solicitation, advertisement or invitation to transact in any real property.',
            'All listings are marked DEMO and are generated from local sample data.',
          ],
        },
        {
          h: 'No transactions',
          p: [
            'This platform does not facilitate payments, bookings, token advances or property purchases, and does not simulate their completion.',
            'Enquiry flows demonstrate interface behaviour only and create no obligation for any party.',
          ],
        },
        {
          h: 'No verification of listings',
          p: [
            'Titles, survey numbers, approvals, ownership, availability and consultant identities are not verified. Users must engage independent legal and technical diligence before any real transaction.',
          ],
        },
        {
          h: 'Acceptable use',
          p: [
            'Do not attempt to extract, scrape or republish the demo inventory as real property data, and do not present these listings on any other channel as genuine availability.',
          ],
        },
      ]}
    />
  );
}
