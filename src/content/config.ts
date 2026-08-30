import { defineCollection, reference, z } from 'astro:content';

// Keep in sync with the keys of `icons` in src/data/icons.mjs — spelled out
// here (rather than derived) so content frontmatter gets real validation and
// <Icon> call sites get real autocomplete instead of a bare `string`.
const iconName = z.enum([
  'satellite-dish',
  'terminal',
  'signal-bars',
  'envelope',
  'speech-bubble',
  'smartphone',
  'wifi',
  'arrow-down',
  'star',
  'floppy-disk',
  'globe',
]);

// A historical period is the unit the homepage scrolls through. Add a new
// era by dropping one more file in src/content/periods/ — the homepage,
// sidebar nav, and prev/next article ordering all pick it up automatically
// via `order`.
const periods = defineCollection({
  type: 'content',
  schema: z.object({
    // Sort key for the sidebar list and the homepage's scroll order.
    order: z.number(),
    // Display label for the year span, e.g. "1997–2004".
    range: z.string(),
    // The period's editorial title, e.g. "You've Got Mail".
    title: z.string(),
    // One or two sentence introduction shown under the heading on the homepage.
    intro: z.string(),
    // Spot-illustration icon for this era — one of the names in src/data/icons.mjs.
    icon: iconName,
  }),
});

// One article per movie/scene. Add a new one by creating a single Markdown
// file in src/content/articles/ — it will appear under its period on the
// homepage and slot into the site-wide previous/next chain automatically.
const articles = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    // References a period's filename (without extension), e.g. "1997-2004".
    period: reference('periods'),
    // The year this piece of internet history is anchored to.
    year: z.number(),
    film: z.string(),
    filmYear: z.number(),
    // Path under /public, e.g. "/images/stills/youve-got-mail.svg".
    image: z.string(),
    imageAlt: z.string(),
    caption: z.string(),
    excerpt: z.string(),
    // Sort key within a period, and tiebreaker for the site-wide reading order.
    order: z.number().default(1),
    icon: iconName.optional(),
    // When true, the article renders a visible "placeholder" notice.
    // Flip to false once the real research and copy are in.
    draft: z.boolean().default(true),
  }),
});

export const collections = { periods, articles };
