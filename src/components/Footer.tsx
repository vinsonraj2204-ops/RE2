import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { PROPERTIES } from '../data/properties';
import { CATEGORIES, LOCATIONS } from '../data/taxonomy';

export function Footer() {
  const count = (key: string) => PROPERTIES.filter((p) => p.locationKey === key).length;
  return (
    <footer className="relative overflow-hidden bg-land-950 text-ivory">
      <div className="gold-hairline absolute inset-x-0 top-0" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo dark />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/65">
            LANDORA is a demonstration marketplace concept for land and plotted-property discovery
            around Hyderabad, Telangana. Every listing, advisor and count on this site is
            illustrative demo data.
          </p>
          <p className="font-display mt-6 text-lg italic text-gold-300">
            Discover Land. Own Possibilities.
          </p>
        </div>

        <FooterCol title="Categories">
          {CATEGORIES.slice(0, 6).map((c) => (
            <FooterLink key={c.key} to={`/properties?category=${c.key}`}>
              {c.name}
            </FooterLink>
          ))}
          <FooterLink to="/properties">All Properties</FooterLink>
        </FooterCol>

        <FooterCol title="Locations">
          {LOCATIONS.slice(0, 6).map((l) => (
            <FooterLink key={l.key} to={`/locations/${l.key}`}>
              {l.name} ({count(l.key)})
            </FooterLink>
          ))}
          <FooterLink to="/locations">All Locations</FooterLink>
        </FooterCol>

        <FooterCol title="Company">
          <FooterLink to="/about">About LANDORA</FooterLink>
          <FooterLink to="/contact">Contact</FooterLink>
          <FooterLink to="/list-property">List Your Property</FooterLink>
          <FooterLink to="/enquiries">My Enquiries</FooterLink>
          <FooterLink to="/account">Sign In / Register</FooterLink>
          <FooterLink to="/wishlist">Wishlist</FooterLink>
          <FooterLink to="/compare">Compare</FooterLink>
          <FooterLink to="/privacy">Privacy Policy</FooterLink>
          <FooterLink to="/terms">Terms &amp; Conditions</FooterLink>
          <FooterLink to="/photo-credits">Photography Credits</FooterLink>
        </FooterCol>
      </div>

      <div className="border-t border-ivory/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-[0.7rem] text-ivory/50 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} LANDORA Demo. Built as a front-end showcase.</p>
          <p>
            Photography: Unsplash (Unsplash Licence) ·{' '}
            <Link to="/photo-credits" className="underline underline-offset-2 hover:text-gold-300">
              credits
            </Link>
          </p>
          <p>Hyderabad, Telangana, India · Illustrative inventory only</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-gold-400">
        {title}
      </h3>
      <ul className="mt-4 space-y-2">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-sm text-ivory/70 transition-colors hover:text-gold-300">
        {children}
      </Link>
    </li>
  );
}
