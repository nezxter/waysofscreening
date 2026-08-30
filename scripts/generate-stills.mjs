#!/usr/bin/env node
// Generates abstract, non-photographic placeholder "film stills" as static
// SVG files in public/images/stills/. These stand in for real movie stills
// until you have licensed/your own imagery to drop in — see README.md.
//
// Visual language: a posterized (few-tone) grayscale wash, a dithered
// black/white speckle texture, and one spot icon rendered in a real, muted
// color. The color is invisible by default because the page shows every
// still through a CSS grayscale() filter — hovering (or opening the
// article) removes that filter and reveals the icon's real color, so the
// "color as a found artifact in a monochrome interface" idea lives partly
// in this file and partly in ArticleStill.astro's CSS.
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

// A handful of grayscale bands to posterize the wash into, rather than a
// smooth photographic gradient — reads more like a limited-palette bitmap.
const GRAY_BANDS = ['#101010', '#3a3a3a', '#6e6e6e', '#a6a6a6', '#d8d8d8'];

// The one real color each still's icon is drawn in — invisible under the
// page's default grayscale() filter, revealed on hover/open.
const CLIP_COLORS = ['#c8341f', '#1f7a3d', '#1a4fb4'];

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
  const angle = 25 + (hash % 6) * 11; // 25..80deg band angle
  const iconScale = 2.6 + ((hash >> 3) % 4) * 0.25; // ~2.6..3.35
  const iconRotate = ((hash >> 6) % 9) - 4; // -4..4 degrees, barely-there tilt
  const clipColor = CLIP_COLORS[hash % CLIP_COLORS.length];
  const anchor = iconAnchor(pos);
  const iconMarkup = icons[icon];
  const gradId = `grad-${slug}`;
  const ditherId = `dither-${slug}`;
  const vignetteId = `vignette-${slug}`;

  if (!iconMarkup) {
    throw new Error(`Unknown icon "${icon}" for still "${slug}"`);
  }

  const rad = (angle * Math.PI) / 180;
  const x2 = 50 + Math.cos(rad) * 50;
  const y2 = 50 + Math.sin(rad) * 50;
  const x1 = 50 - Math.cos(rad) * 50;
  const y1 = 50 - Math.sin(rad) * 50;

  // Hard-edged (posterized) stops instead of a smooth interpolation.
  const bandCount = GRAY_BANDS.length;
  const bandStops = GRAY_BANDS.map((color, i) => {
    const start = (i / bandCount) * 100;
    const end = ((i + 1) / bandCount) * 100;
    return `<stop offset="${start}%" stop-color="${color}" /><stop offset="${end}%" stop-color="${color}" />`;
  }).join('');

  // A sparse diagonal watermark, blended with `difference` so it stays
  // legible against any of the posterized bands underneath — an honest
  // "this is not final artwork" mark, not something meant to be admired.
  const watermarkRows = [];
  for (let row = 0; row < 3; row += 1) {
    watermarkRows.push(
      `<text x="${-40 + row * 340}" y="${140 + row * 130}" transform="rotate(-18 ${-40 + row * 340} ${140 + row * 130})" font-family="'Courier New', monospace" font-size="22" letter-spacing="6" fill="#ffffff" fill-opacity="0.5">PLACEHOLDER STILL &#183; PLACEHOLDER STILL</text>`,
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="presentation" aria-hidden="true">
  <defs>
    <linearGradient id="${gradId}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">
      ${bandStops}
    </linearGradient>
    <radialGradient id="${vignetteId}" cx="50%" cy="46%" r="75%">
      <stop offset="55%" stop-color="#000000" stop-opacity="0" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.4" />
    </radialGradient>
    <filter id="${ditherId}" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="${hash % 97}" stitchTiles="stitch" result="noise" />
      <feColorMatrix in="noise" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" result="gray" />
      <feComponentTransfer in="gray">
        <feFuncR type="discrete" tableValues="0 1" />
        <feFuncG type="discrete" tableValues="0 1" />
        <feFuncB type="discrete" tableValues="0 1" />
      </feComponentTransfer>
    </filter>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#${gradId})" />
  <rect width="${WIDTH}" height="${HEIGHT}" filter="url(#${ditherId})" opacity="0.14" />

  <g transform="translate(${anchor.x} ${anchor.y}) rotate(${iconRotate}) scale(${iconScale}) translate(-24 -24)" stroke="${clipColor}" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
    ${iconMarkup}
  </g>

  <g opacity="0.5" overflow="hidden" style="mix-blend-mode:difference">${watermarkRows.join('\n    ')}</g>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#${vignetteId})" />

  <rect x="10.5" y="10.5" width="${WIDTH - 21}" height="${HEIGHT - 21}" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1" style="mix-blend-mode:difference" />

  <g stroke="#ffffff" stroke-opacity="0.8" stroke-width="1.5" style="mix-blend-mode:difference">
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
