import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export interface OrderedArticle {
  article: CollectionEntry<'articles'>;
  period: CollectionEntry<'periods'>;
}

let orderedCache: OrderedArticle[] | null = null;

/**
 * All articles, resolved with their period entry attached, sorted first by
 * the period's `order` and then by the article's own `order` — this is the
 * single global reading sequence used for homepage grouping and for
 * previous/next navigation on article pages.
 */
export async function getOrderedArticles(): Promise<OrderedArticle[]> {
  if (orderedCache) return orderedCache;

  const articles = await getCollection('articles');
  const resolved: OrderedArticle[] = [];
  for (const article of articles) {
    const period = await getEntry(article.data.period);
    if (!period) continue;
    resolved.push({ article, period });
  }

  resolved.sort((a, b) => {
    if (a.period.data.order !== b.period.data.order) {
      return a.period.data.order - b.period.data.order;
    }
    return a.article.data.order - b.article.data.order;
  });

  orderedCache = resolved;
  return resolved;
}

export async function getSortedPeriods(): Promise<CollectionEntry<'periods'>[]> {
  const periods = await getCollection('periods');
  return [...periods].sort((a, b) => a.data.order - b.data.order);
}
