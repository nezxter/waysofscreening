// Shared line-art icon set for the archive's decorative "spot illustrations".
//
// Each entry is raw inner-SVG markup on a 0 0 48 48 grid, meant to be dropped
// into a wrapping <svg> that sets fill="none" stroke="currentColor". Kept as
// plain markup strings (not .astro/.jsx) so the exact same data can be used
// both by <Icon /> in the browser and by scripts/generate-stills.mjs on the
// server/build side to draw icons into the generated placeholder stills.
//
// Style: restrained geometric line construction (circles, rects, arcs) in the
// spirit of engraved archive marks rather than pictorial clip art.

export const icons = {
  'satellite-dish': `
    <path d="M9 27 A15.5 9 0 0 1 39 23" />
    <line x1="24" y1="29.5" x2="24" y2="40" />
    <line x1="16" y1="40" x2="32" y2="40" />
    <circle cx="24" cy="29.5" r="2" fill="currentColor" stroke="none" />
    <path d="M31 11 A12 12 0 0 1 39 19" stroke-dasharray="1 4.5" />
  `,
  terminal: `
    <rect x="8" y="9" width="32" height="22" />
    <line x1="13" y1="15.5" x2="22" y2="15.5" />
    <line x1="13" y1="20.5" x2="27" y2="20.5" />
    <line x1="20" y1="31" x2="20" y2="35" />
    <line x1="28" y1="31" x2="28" y2="35" />
    <rect x="15" y="35" width="18" height="4" />
  `,
  'signal-bars': `
    <line x1="8" y1="34" x2="40" y2="34" />
    <line x1="12" y1="34" x2="12" y2="27" />
    <line x1="19" y1="34" x2="19" y2="21" />
    <line x1="26" y1="34" x2="26" y2="15" />
    <line x1="33" y1="34" x2="33" y2="21" />
  `,
  envelope: `
    <rect x="7" y="12" width="34" height="24" />
    <path d="M7.5 13 L24 27 L40.5 13" />
  `,
  'speech-bubble': `
    <path d="M8 10 h30 a2 2 0 0 1 2 2 v16 a2 2 0 0 1 -2 2 h-19 l-7.5 7.5 v-7.5 h-3.5 a2 2 0 0 1 -2 -2 v-16 a2 2 0 0 1 2 -2 z" />
    <line x1="14" y1="18" x2="34" y2="18" />
    <line x1="14" y1="24" x2="27" y2="24" />
  `,
  smartphone: `
    <rect x="16" y="6" width="16" height="36" rx="1.5" />
    <line x1="21" y1="38" x2="27" y2="38" />
  `,
  wifi: `
    <circle cx="24" cy="35" r="1.8" fill="currentColor" stroke="none" />
    <path d="M17.5 28.5 a9.5 9.5 0 0 1 13 0" />
    <path d="M11 22 a18.5 18.5 0 0 1 26 0" />
    <path d="M4.5 15.5 a27.5 27.5 0 0 1 39 0" />
  `,
  'arrow-down': `
    <line x1="24" y1="8" x2="24" y2="34" />
    <path d="M13 24 L24 37 L35 24" />
  `,
  star: `
    <path d="M24 5 L27.5 20.5 L43 24 L27.5 27.5 L24 43 L20.5 27.5 L5 24 L20.5 20.5 Z" />
  `,
  'floppy-disk': `
    <rect x="8" y="8" width="32" height="32" />
    <rect x="14" y="8" width="16" height="9" />
    <rect x="18.5" y="8" width="3.5" height="6.5" fill="currentColor" stroke="none" />
    <rect x="12.5" y="25.5" width="23" height="10.5" />
  `,
  globe: `
    <circle cx="24" cy="24" r="16" />
    <ellipse cx="24" cy="24" rx="6.5" ry="16" />
    <line x1="8.3" y1="24" x2="39.7" y2="24" />
    <path d="M10.3 16.5 h27.4" />
    <path d="M10.3 31.5 h27.4" />
  `,
};

export const iconNames = Object.keys(icons);
