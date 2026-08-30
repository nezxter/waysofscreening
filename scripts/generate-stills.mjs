#!/usr/bin/env node
// Generates abstract, non-photographic placeholder "film stills" as static
// SVG files in public/images/stills/. These stand in for real movie stills
// until you have licensed/your own imagery to drop in — see README.md.
//
// Each still is a deterministic composition (duotone wash + grain + vignette
// + one spot icon + corner registration marks + a faint diagonal
// "placeholder" watermark) so re-running this script is idempotent and safe.
//
// Usage: npm run generate:stills

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { icons } from '../src/data/icons.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '..', 'public', 'images', 'stills');

const WIDTH = 800;
const HEIGHT = 450;

// Muted duotone pairs — deliberately desaturated so the generated stills read
// as "different film stocks" without ever tipping into bright/saturated
// color, keeping them compatible with the aged-paper interface around them.
const PALETTES = [
  { name: 'burgundy', dark: '#4a151d', light: '#e7dccb' },
  { name: 'slate-blue', dark: '#2b3a46', light: '#dcd6c6' },
  { name: 'olive', dark: '#41401f', light: '#e4dcc4' },
  { name: 'sepia', dark: '#4d3a22', light: '#e7dbbf' },
  { name: 'charcoal', dark: '#33312d', light: '#e6e0d0' },
];

// slug -> { icon, iconPosition }. iconPosition is a rough rule-of-thirds
// anchor so the glyph doesn't always sit dead center.
const STILLS = [
  { slug: 'networks-before-the-web', icon: 'satellite-dish', pos: 'right' },
  { slug: 'a-computer-in-the-den', icon: 'terminal', pos: 'left' },
  { slug: 'the-sound-of-connecting', icon: 'signal-bars', pos: 'right' },
  { slug: 'browsing-the-new-frontier', icon: 'signal-bars', pos: 'left' },
  { slug: 'youve-got-mail', icon: 'envelope', pos: 'right' },
  { slug: 'reality-as-interface', icon: 'terminal', pos: 'center' },
  { slug: 'everyone-youve-ever-known', icon: 'speech-bubble', pos: 'left' },
  { slug: 'a-voice-in-your-pocket', icon: 'smartphone', pos: 'right' },
  { slug: 'life-through-a-small-rectangle', icon: 'wifi', pos: 'center' },
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function iconAnchor(pos) {
  switch (pos) {
    case 'left':
      return { x: WIDTH * 0.27, y: HEIGHT * 0.52 };
    case 'right':
      return { x: WIDTH * 0.73, y: HEIGHT * 0.48 };
    default:
      return { x: WIDTH * 0.5, y: HEIGHT * 0.5 };
  }
}

function buildStill({ slug, icon, pos }) {
  const hash = hashString(slug);
  const palette = PALETTES[hash % PALETTES.length];
  const angle = 25 + (hash % 6) * 11; // 25..80deg gradient angle
  const iconScale = 2.6 + ((hash >> 3) % 4) * 0.25; // ~2.6..3.35
  const iconRotate = ((hash >> 6) % 9) - 4; // -4..4 degrees, barely-there tilt
  const anchor = iconAnchor(pos);
  const iconMarkup = icons[icon];
  const gradId = `grad-${slug}`;
  const grainId = `grain-${slug}`;
  const vignetteId = `vignette-${slug}`;

  if (!iconMarkup) {
    throw new Error(`Unknown icon "${icon}" for still "${slug}"`);
  }

  const rad = (angle * Math.PI) / 180;
  const x2 = 50 + Math.cos(rad) * 50;
  const y2 = 50 + Math.sin(rad) * 50;
  const x1 = 50 - Math.cos(rad) * 50;
  const y1 = 50 - Math.sin(rad) * 50;

  // A sparse diagonal watermark repeated a few times, kept very faint —
  // an honest "this is not final artwork" mark, not a design element you're
  // meant to notice consciously.
  const watermarkRows = [];
  for (let row = 0; row < 3; row += 1) {
    watermarkRows.push(
      `<text x="${-40 + row * 340}" y="${140 + row * 130}" transform="rotate(-18 ${-40 + row * 340} ${140 + row * 130})" font-family="'Courier New', monospace" font-size="22" letter-spacing="6" fill="${palette.light}" fill-opacity="0.07">PLACEHOLDER STILL &#183; PLACEHOLDER STILL</text>`,
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="presentation" aria-hidden="true">
  <defs>
    <linearGradient id="${gradId}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">
      <stop offset="0%" stop-color="${palette.dark}" />
      <stop offset="100%" stop-color="${palette.light}" />
    </linearGradient>
    <radialGradient id="${vignetteId}" cx="50%" cy="46%" r="75%">
      <stop offset="55%" stop-color="#000000" stop-opacity="0" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.38" />
    </radialGradient>
    <filter id="${grainId}" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${hash % 97}" stitchTiles="stitch" result="noise" />
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0" />
    </filter>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#${gradId})" />
  <rect width="${WIDTH}" height="${HEIGHT}" filter="url(#${grainId})" opacity="0.16" />

  <g transform="translate(${anchor.x} ${anchor.y}) rotate(${iconRotate}) scale(${iconScale}) translate(-24 -24)" stroke="${palette.light}" fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.55">
    ${iconMarkup}
  </g>

  <g opacity="0.65" overflow="hidden">${watermarkRows.join('\n    ')}</g>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#${vignetteId})" />

  <rect x="10.5" y="10.5" width="${WIDTH - 21}" height="${HEIGHT - 21}" fill="none" stroke="${palette.light}" stroke-opacity="0.5" stroke-width="1" />

  <g stroke="${palette.light}" stroke-opacity="0.75" stroke-width="1.5">
    <path d="M10 28 V10 H28" fill="none" />
    <path d="M${WIDTH - 28} 10 H${WIDTH - 10} V28" fill="none" />
    <path d="M${WIDTH - 10} ${HEIGHT - 28} V${HEIGHT - 10} H${WIDTH - 28}" fill="none" />
    <path d="M28 ${HEIGHT - 10} H10 V${HEIGHT - 28}" fill="none" />
  </g>
</svg>
`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await Promise.all(
    STILLS.map(async (still) => {
      const svg = buildStill(still);
      const outPath = path.join(OUT_DIR, `${still.slug}.svg`);
      await writeFile(outPath, svg, 'utf8');
      console.log(`wrote ${path.relative(process.cwd(), outPath)}`);
    }),
  );
  console.log(`\nGenerated ${STILLS.length} placeholder stills in ${path.relative(process.cwd(), OUT_DIR)}/`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
