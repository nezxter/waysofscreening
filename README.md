# Ways of Screening

A personal, subjective archive of internet history, told through movie scenes.
Built with [Astro](https://astro.build) and Markdown content collections — no
backend, no database, no CMS. New periods and articles are added by creating
content files, not by touching layout code.

## Running it locally

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # type-checks with `astro check`, then builds to dist/
npm run preview   # serve the production build locally
```

## Project structure

```
src/
  content/
    config.ts          # the schema for periods & articles (read this first)
    periods/*.md        # one file per historical era
    articles/*.md        # one file per movie/article
  data/
    icons.mjs            # the shared spot-illustration icon set
  layouts/
    BaseLayout.astro      # <html> shell, fonts, sidebar + main slot
  components/
    Sidebar.astro          # left nav: title, description, period list, scrollspy
    PeriodSection.astro     # one homepage section (heading + stills grid)
    ArticleStill.astro       # one clickable still + minimal caption
    Icon.astro                # renders one icon from data/icons.mjs
  pages/
    index.astro                # homepage — generated from the collections
    about.astro                  # About page
    articles/[slug].astro         # article template (prev/next, hero, prose)
  styles/
    global.css                     # design tokens + base styles (read this second)
scripts/
  generate-stills.mjs               # regenerates the placeholder film stills
public/
  images/stills/*.svg                # generated placeholder stills (see below)
```

## Adding a new historical period

Create a file in `src/content/periods/`, named after the period (the filename
becomes its URL anchor, e.g. `2025-2030.md` → `/#2025-2030`):

```md
---
order: 8
range: "2025–2030"
title: "Whatever You Want to Call It"
intro: "One or two sentences shown under the heading on the homepage."
icon: wifi
---
```

- `order` controls where it falls in the sidebar and the homepage scroll —
  and, combined with each article's own `order`, the site-wide previous/next
  chain on article pages.
- `icon` must be one of the names in `src/data/icons.mjs` (see below). The
  schema validates this at build time, so a typo fails loudly instead of
  silently rendering nothing.

The new period appears automatically in the sidebar and homepage — nothing
else needs to change. A period with no articles yet still renders (with a
small "no articles yet" note instead of a blank grid).

## Adding a new article

Create a file in `src/content/articles/`:

```md
---
title: "Article Title"
period: "1997-2004"          # must match a period filename, minus ".md"
year: 2001
film: "Some Film"
filmYear: 2001
image: "/images/stills/some-film.svg"
imageAlt: "Describe what the image actually shows."
caption: "Caption shown under the hero image on the article page."
excerpt: "One sentence, used as the page's meta description."
order: 1                      # sort order within the period
draft: true                   # shows a visible "placeholder" notice; set false when the writing is real
---

Regular Markdown body content goes here. Use blank lines between paragraphs.

> Any blockquote automatically renders as a styled pull quote.

Keep using paragraphs and blockquotes freely — both `##`/`###` headings and
`**bold**`/`*italic*` are styled already.
```

It will automatically appear under its period on the homepage, and slot into
the site-wide previous/next chain on article pages. No routing or layout code
to touch.

## Images: swapping placeholders for the real thing

Every `image` field currently points at a generated abstract SVG in
`public/images/stills/` — a duotone gradient, one small icon, grain, and a
faint "PLACEHOLDER STILL" watermark, standing in for a real frame. To use a
real image instead:

1. Drop a `.jpg`/`.png`/`.webp` file anywhere under `public/` (e.g.
   `public/images/stills/some-film.jpg`).
2. Point `image:` at it and rewrite `imageAlt` and `caption` to describe the
   real picture.
3. Remove `draft: true` (or set it to `false`) once the surrounding article
   text is real too — that's what makes the "placeholder" badge disappear.

To regenerate the placeholder SVGs (e.g. after adding a new article that
still needs a stand-in image), add an entry to the `STILLS` array in
`scripts/generate-stills.mjs` and run:

```sh
npm run generate:stills
```

## The icon system

`src/data/icons.mjs` holds the whole spot-illustration set (satellite dish,
terminal, envelope, globe, etc.) as plain inner-SVG markup, shared between the
`<Icon>` component (used live in pages) and `generate-stills.mjs` (used to
draw the small glyph baked into each placeholder still). To add a new icon,
add a `'name': '<svg markup>'` entry there and add the same name to the
`iconName` enum in `src/content/config.ts`.

The one-to-three "curated, unexpected" decorative overlays per section (like
the floppy disk overlapping the 1980s still, or the envelope overlapping the
You've Got Mail still) are hand-placed in `PeriodSection.astro`, keyed off a
period's slug — intentionally not automatic, so they stay occasional rather
than decorating every section identically.

## Typography

Set in `src/styles/global.css`:

```css
--font-serif: 'Source Serif 4', Georgia, 'Times New Roman', serif;
--font-mono: 'IBM Plex Mono', 'SF Mono', Menlo, Consolas, monospace;
```

Serif is used for headings and article body copy; monospace is used for
navigation, dates, captions, and metadata labels. To swap either typeface,
change the font-family stack here and update the corresponding
`@fontsource/...` import lines at the top of `src/layouts/BaseLayout.astro`
(or replace them with a different self-hosted/Google Fonts setup entirely).

## Colors

Also in `src/styles/global.css`, under `:root`:

```css
--color-paper: #f1ead9;         /* page background */
--color-paper-raised: #e8dfc9;  /* sidebar / image-frame background */
--color-ink: #201b14;           /* body text */
--color-ink-soft: #57503f;      /* secondary text, captions */
--color-line: #beac8a;          /* thin rules & borders */
--color-accent: #7a1626;        /* the one accent color (links, active states) */
```

Everything else in the site references these variables, so retheming is a
matter of changing values here rather than hunting through components.

## What's deliberately not built yet

- All article bodies are placeholder copy, clearly marked with a "placeholder
  content" badge (driven by `draft: true` in frontmatter) — see `about.astro`
  for the in-universe explanation of this.
- All images are generated placeholders, not real film stills (see above).
- No backend, database, auth, search, or CMS, per the brief — content is
  entirely file-based.
