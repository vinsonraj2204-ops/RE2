import { motion, useInView, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/utils';

/** Scroll-triggered reveal used across every page section. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Magnetic CTA button: gently follows the cursor, springs back on leave. */
export function MagneticButton({
  children,
  className,
  variant = 'solid',
  ...rest
}: {
  variant?: 'solid' | 'gold' | 'ghost-dark';
  children: ReactNode;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 18 });
  const y = useSpring(0, { stiffness: 220, damping: 18 });

  return (
    <motion.button
      ref={ref}
      style={{ x, y }}
      onMouseMove={(e) => {
        if (reduce || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set(((e.clientX - (r.left + r.width / 2)) / r.width) * 14);
        y.set(((e.clientY - (r.top + r.height / 2)) / r.height) * 10);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold tracking-wide transition-colors',
        variant === 'solid' &&
          'bg-land-900 text-ivory hover:bg-land-700 shadow-card',
        variant === 'gold' &&
          'bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-land-950 hover:brightness-105 shadow-card',
        variant === 'ghost-dark' &&
          'border border-land-900/30 text-land-900 hover:bg-land-900 hover:text-ivory',
        className
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

/** Animated INR price counter that runs when scrolled into view. */
export function AnimatedPrice({
  value,
  className,
  format,
}: {
  value: number;
  className?: string;
  format: (n: number) => string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const duration = 1100;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className={className}>
      {format(display)}
    </span>
  );
}

/** Perspective tilt wrapper for cards and media. */
export function Tilt({
  children,
  className,
  intensity = 8,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 180, damping: 16 });
  const ry = useSpring(0, { stiffness: 180, damping: 16 });
  const rotateX = useTransform<number, number>(rx, (v) => v);
  const rotateY = useTransform<number, number>(ry, (v) => v);

  const onMove = (e: React.MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * intensity);
    rx.set(-py * intensity);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}


export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  dark = false,
  center = true,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <Reveal className={cn('max-w-2xl', center && 'mx-auto text-center')}>
      <p
        className={cn(
          'text-xs font-semibold uppercase tracking-[0.32em]',
          dark ? 'text-gold-400' : 'text-gold-600'
        )}
      >
        {eyebrow}
      </p>
      <h2
        className={cn(
          'font-display mt-3 text-3xl font-semibold sm:text-4xl lg:text-[2.75rem] lg:leading-tight',
          dark ? 'text-ivory' : 'text-land-950'
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={cn('mt-4 text-sm leading-relaxed sm:text-base', dark ? 'text-ivory/70' : 'text-earth-600')}>
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}

export function Badge({
  children,
  tone = 'gold',
  className,
}: {
  children: ReactNode;
  tone?: 'gold' | 'green' | 'ivory';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em]',
        tone === 'gold' && 'bg-gold-500/15 text-gold-600 ring-1 ring-gold-500/40',
        tone === 'green' && 'bg-land-900/10 text-land-800 ring-1 ring-land-900/20',
        tone === 'ivory' && 'bg-ivory/85 text-land-950 ring-1 ring-ivory/60',
        className
      )}
    >
      {children}
    </span>
  );
}
