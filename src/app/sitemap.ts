import { MetadataRoute } from 'next';
import { fetchScreenerBundle } from '@/lib/discover-tokens';
import { ALL_TOKENS } from '@/lib/tokens';
import { tokenCanonicalUrl } from '@/lib/seo-pages';
import { EXCHANGES, getCountries } from '@/lib/markets';
import { comparePath, loadCompareIndex } from '@/lib/compare';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';
export const revalidate = 3600;

const BASE = 'https://stocksonsolana.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  let tokens = ALL_TOKENS;
  let prices: Record<string, { volume24h: number | null }> = {};
  try {
    const bundle = await fetchScreenerBundle();
    if (bundle.tokens.length) tokens = bundle.tokens;
    prices = bundle.prices;
  } catch {
    tokens = ALL_TOKENS;
  }

  const ranked = [...tokens].sort((a, b) => {
    const va = prices[a.mint]?.volume24h ?? 0;
    const vb = prices[b.mint]?.volume24h ?? 0;
    return vb - va;
  });

  const slugCounts = new Map<string, number>();
  for (const tok of ranked) {
    const slug = tok.symbol.toLowerCase();
    slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1);
  }
  const seen = new Set<string>();
  const tokenPages: MetadataRoute.Sitemap = [];
  for (const tok of ranked) {
    const slug = tok.symbol.toLowerCase();
    const colliding = (slugCounts.get(slug) ?? 0) > 1;
    const key = colliding ? `${slug}:${tok.mint}` : slug;
    if (seen.has(key)) continue;
    seen.add(key);
    tokenPages.push({
      url: tokenCanonicalUrl(tok, colliding),
      lastModified: now,
      changeFrequency: 'hourly',
      priority: tokenPages.length < 30 ? 0.9 : 0.6,
    });
  }

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: 'hourly', priority: 1 },
    { url: `${BASE}/markets`, lastModified: now, changeFrequency: 'hourly', priority: 0.8 },
    { url: `${BASE}/exchanges`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/collateral`, lastModified: now, changeFrequency: 'hourly', priority: 0.7 },
    { url: `${BASE}/premium`, lastModified: now, changeFrequency: 'hourly', priority: 0.8 },
    { url: `${BASE}/compare`, lastModified: now, changeFrequency: 'hourly', priority: 0.8 },
    { url: `${BASE}/partners`, lastModified: now, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${BASE}/brand`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/mascot`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/press`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.2 },
    { url: `${BASE}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.2 },
  ];

  const marketPages: MetadataRoute.Sitemap = [
    ...getCountries().map((c) => ({
      url: `${BASE}/markets/${c.code}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.6,
    })),
    ...EXCHANGES.map((ex) => ({
      url: `${BASE}/markets/${ex.countryCode}/${ex.id}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.5,
    })),
  ];

  let comparePages: MetadataRoute.Sitemap = [];
  try {
    const index = await loadCompareIndex();
    comparePages = index.map((r, i) => ({
      url: `${BASE}${comparePath(r.key)}`,
      lastModified: now,
      changeFrequency: 'hourly' as const,
      priority: i < 20 ? 0.7 : 0.5,
    }));
  } catch {
    comparePages = [];
  }

  return [...staticPages, ...marketPages, ...tokenPages, ...comparePages];
}
