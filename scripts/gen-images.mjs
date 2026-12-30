// Generates the full local image library for LANDORA as lightweight SVG art.
// Every property gets two scenic variants (primary + hover) so no image ever
// depends on the network. Deterministic output: same seed -> same files.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = join(process.cwd(), 'public', 'img');
mkdirSync(outDir, { recursive: true });

const lcg = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

// [skyTop, skyBottom, sun, hillFar, hillMid, field, fieldDark, tree]
const palettes = [
  ['#dff0e2', '#f7f3df', '#e8b04b', '#9ec3a0', '#5f9367', '#3f7a4f', '#2c5e3d', '#1d4429'],
  ['#e9f4ec', '#fdf3dd', '#d99a4e', '#a9cfa9', '#6a9a6c', '#4a8455', '#336741', '#20492c'],
  ['#e3ecdf', '#f6ead2', '#e0a34f', '#8fbb97', '#568a5f', '#3a7346', '#2a5a36', '#1a4124'],
  ['#e7eef2', '#f9f0dc', '#e2a955', '#a3c4a6', '#62936c', '#447f52', '#2f6340', '#1e4627'],
  ['#f3ead6', '#f9eed3', '#dcae62', '#b5cf9f', '#74a06c', '#4e8a54', '#397040', '#22502c'],
  ['#dcebe6', '#f5efdd', '#e5b45e', '#97c19c', '#5b9063', '#3d7a4a', '#2a5e38', '#194323'],
  ['#e4f1e7', '#f8f1de', '#dda356', '#9fc7a2', '#619568', '#428050', '#2e663d', '#1c4726'],
  ['#ece9dc', '#faf0d6', '#d9a04e', '#adc6a1', '#6f9d6d', '#49864f', '#33693c', '#1f4a28'],
];

function hillPath(rand, baseY, amp, w, h) {
  const seg = 6;
  let d = `M0 ${h} L0 ${baseY}`;
  for (let i = 0; i <= seg; i++) {
    const x = (w / seg) * i;
    const y = baseY - Math.sin((i / seg) * Math.PI * (1 + rand() * 0.6)) * amp - rand() * amp * 0.4;
    const cx = x - w / seg / 2;
    d += ` Q${Math.max(cx, 0)} ${y} ${x} ${baseY - Math.sin((i / seg) * Math.PI) * amp * 0.5}`;
  }
  d += ` L${w} ${h} Z`;
  return d;
}

function scene(seed, variant) {
  const rand = lcg(seed * 7919 + variant * 104729 + 13);
  const p = palettes[(seed + variant * 3) % palettes.length];
  const w = 1600;
  const h = 900;
  const sunX = 260 + rand() * 1080;
  const sunY = 150 + rand() * 120;
  const trees = Array.from({ length: 7 + Math.floor(rand() * 5) }, () => {
    const tx = 60 + rand() * (w - 120);
    const ty = h * 0.62 + rand() * h * 0.16;
    const s = 0.7 + rand() * 0.9;
    return { tx, ty, s };
  });
  const stripes = Array.from({ length: 9 }, (_, i) => i);
  const clouds = Array.from({ length: 3 }, () => ({
    x: 120 + rand() * (w - 300),
    y: 80 + rand() * 160,
    s: 0.6 + rand() * 1.1,
  }));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/>
    </linearGradient>
    <radialGradient id="sunG" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${p[2]}" stop-opacity="0.95"/>
      <stop offset="0.55" stop-color="${p[2]}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="${p[2]}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="field" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p[5]}"/><stop offset="1" stop-color="${p[6]}"/>
    </linearGradient>
    <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.6" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#041a12" stop-opacity="0.28"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  <circle cx="${sunX}" cy="${sunY}" r="230" fill="url(#sunG)"/>
  <circle cx="${sunX}" cy="${sunY}" r="56" fill="${p[2]}" opacity="0.9"/>
  ${clouds
    .map(
      (c) =>
        `<g opacity="0.5" transform="translate(${c.x} ${c.y}) scale(${c.s})"><ellipse cx="0" cy="0" rx="120" ry="26" fill="#ffffff" opacity="0.7"/><ellipse cx="60" cy="-14" rx="80" ry="20" fill="#ffffff" opacity="0.6"/></g>`
    )
    .join('')}
  <path d="${hillPath(rand, h * 0.52, 120, w, h)}" fill="${p[3]}"/>
  <path d="${hillPath(rand, h * 0.6, 90, w, h)}" fill="${p[4]}"/>
  <path d="M0 ${h * 0.68} L${w} ${h * 0.6} L${w} ${h} L0 ${h} Z" fill="url(#field)"/>
  ${stripes
    .map(
      (i) =>
        `<path d="M${-200 + i * 260} ${h} L${400 + i * 300} ${h * 0.66}" stroke="${p[6]}" stroke-opacity="0.35" stroke-width="${6 + (i % 3) * 4}" fill="none"/>`
    )
    .join('')}
  ${trees
    .map(
      (t) =>
        `<g transform="translate(${t.tx} ${t.ty}) scale(${t.s})"><rect x="-4" y="0" width="8" height="46" rx="3" fill="#3a2b1c"/><ellipse cx="0" cy="-26" rx="52" ry="40" fill="${p[7]}"/><ellipse cx="-26" cy="-8" rx="30" ry="22" fill="${p[7]}" opacity="0.85"/><ellipse cx="28" cy="-10" rx="26" ry="20" fill="${p[7]}" opacity="0.8"/></g>`
    )
    .join('')}
  <rect width="${w}" height="${h}" fill="url(#vig)"/>
</svg>`;
}

const TOTAL = 60; // property slots; data references the first 56+
for (let i = 1; i <= TOTAL; i++) {
  writeFileSync(join(outDir, `prop-${i}-a.svg`), scene(i, 0));
  writeFileSync(join(outDir, `prop-${i}-b.svg`), scene(i, 1));
}
console.log(`Generated ${TOTAL * 2} scene images in public/img`);
