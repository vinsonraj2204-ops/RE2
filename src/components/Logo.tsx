import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      aria-label="LANDORA home"
      className={cn('group inline-flex items-center gap-2.5', className)}
    >
      <svg viewBox="0 0 64 64" className="h-10 w-10 shrink-0">
        <defs>
          <linearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ead9ac" />
            <stop offset="0.5" stopColor="#c8a253" />
            <stop offset="1" stopColor="#a9863f" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" className={dark ? 'fill-land-950' : 'fill-land-900'} />
        <path
          d="M32 12 L50 46 H14 Z"
          fill="none"
          stroke="url(#lg-gold)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M32 24 L42 44 H22 Z" fill="url(#lg-gold)" opacity="0.9" />
        <circle cx="32" cy="52" r="2.6" fill="url(#lg-gold)" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-2xl font-semibold tracking-[0.22em] transition-colors',
            dark ? 'text-ivory group-hover:text-gold-300' : 'text-land-950 group-hover:text-land-700'
          )}
        >
          LANDORA
        </span>
        <span
          className={cn(
            'text-[0.6rem] tracking-[0.3em] uppercase',
            dark ? 'text-gold-400' : 'text-earth-600'
          )}
        >
          Discover Land
        </span>
      </span>
    </Link>
  );
}
