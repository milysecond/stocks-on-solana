/**
 * Title, description, canonical and JSON-LD helpers for token and compare pages.
 * Static string builders only — no extra dependencies.
 */
import type { StockToken } from './tokens';
import type { CompareGroup } from './compare';
import { getIssuerCustody } from './custody';
import { SITE_NAME, SITE_URL } from './seo';

export function tokenCanonicalPath(token: { symbol: string; mint: string }, colliding = false): string {
  const base = `/token/${encodeURIComponent(token.symbol.toLowerCase())}`;
  return colliding ? `${base}?mint=${encodeURIComponent(token.mint)}` : base;
}

export function tokenCanonicalUrl(token: { symbol: string; mint: string }, colliding = false): string {
  return `${SITE_URL}${tokenCanonicalPath(token, colliding)}`;
}

/** Unique page title; layout appends " | Stocks on Solana". */
export function tokenSeoTitle(token: Pick<StockToken, 'name' | 'symbol' | 'quoteCurrency'>): string {
  const lse = token.quoteCurrency === 'GBP' ? ' (LSE)' : '';
  return `${token.symbol} price: ${token.name} tokenized stock on Solana${lse}`;
}

export function tokenSeoDescription(token: Pick<StockToken, 'name' | 'symbol' | 'provider' | 'quoteCurrency'>): string {
  if (token.quoteCurrency === 'GBP') {
    return `${token.symbol} is ${token.name}, an LSE listing tokenized on Solana by xStocks. Live on-chain price in USD, London print in GBP, liquidity, chart and mint. Buy ${token.symbol} on Solana via Jupiter.`;
  }
  return `${token.symbol} price: ${token.name} tokenized stock on Solana by ${token.provider}. Live on-chain price, liquidity, premium vs the share, and mint. Buy ${token.name} stock on Solana via Jupiter.`;
}

export function tokenIntro(token: Pick<StockToken, 'name' | 'symbol' | 'provider' | 'quoteCurrency' | 'venue'>): string {
  if (token.quoteCurrency === 'GBP') {
    return `${token.symbol} is ${token.name}, an LSE-listed stock tokenized on Solana by xStocks. The on-chain price is in USD; the London print is in GBP. Use this page for the live price, liquidity, the premium vs the share, and the mint.`;
  }
  const venue = token.venue ? ` (${token.venue})` : '';
  return `${token.symbol} is ${token.name}${venue} tokenized on Solana by ${token.provider}. Use this page for the live on-chain price, liquidity, the premium vs the share, and the mint — or buy ${token.name} stock on Solana via Jupiter.`;
}

function symbolList(symbols: string[], max = 2): string {
  const uniq = [...new Set(symbols)];
  if (uniq.length <= max) {
    if (uniq.length <= 1) return uniq[0] ?? '';
    if (uniq.length === 2) return `${uniq[0]} and ${uniq[1]}`;
    return `${uniq.slice(0, -1).join(', ')} and ${uniq[uniq.length - 1]}`;
  }
  return `${uniq.slice(0, max).join(', ')} & more`;
}

export function compareSeoTitle(g: Pick<CompareGroup, 'name' | 'key' | 'rows'>): string {
  const symbols = g.rows.map((r) => r.token.symbol);
  return `${g.name} on Solana: compare ${symbolList(symbols)}`;
}

export function compareSeoDescription(g: Pick<CompareGroup, 'name' | 'key' | 'rows' | 'issuers'>): string {
  const symbols = g.rows.map((r) => r.token.symbol);
  const issuers = g.issuers.join(', ');
  return `Compare ${symbolList(symbols, 4)} and every other tokenized ${g.name} (${g.key}) on Solana. ${g.rows.length} versions across ${issuers}: price, premium vs the share, liquidity, holders and custody. xStocks vs Ondo and other issuers, side by side.`;
}

export function compareIndexTitle(): string {
  return 'Compare tokenized stocks on Solana: xStocks vs Ondo & more';
}

export function compareIndexDescription(): string {
  return 'Compare every stock tokenized on Solana by more than one issuer — xStocks vs Ondo, Sunrise, Securitize, PreStocks and more. Price, premium vs the share, liquidity, holders, custody and trade links.';
}

export type Breadcrumb = { name: string; href: string };

export function breadcrumbJsonLd(crumbs: Breadcrumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.href.startsWith('http') ? c.href : `${SITE_URL}${c.href}`,
    })),
  };
}

export function compareFaqJsonLd(g: CompareGroup, pageUrl: string) {
  const versions = g.rows
    .map((r) => `${r.token.symbol} (${r.issuer})`)
    .join(', ');
  const custodyBits = g.rows
    .map((r) => {
      const c = r.custody ?? getIssuerCustody(r.token.provider);
      return c ? `${r.token.symbol}: shares held by ${c.holder}${c.qualifier ? ` (${c.qualifier})` : ''}` : null;
    })
    .filter((x): x is string => !!x);
  const uniqueCustody = [...new Set(custodyBits)];
  const xondo = g.rows.filter((r) => r.token.provider === 'xStocks' || r.token.provider === 'Ondo');

  const faqs: { q: string; a: string }[] = [
    {
      q: `Which tokenized versions of ${g.name} are on Solana?`,
      a: `${g.name} (${g.key}) currently has ${g.rows.length} tokenized version${g.rows.length === 1 ? '' : 's'} on Stocks on Solana: ${versions}.`,
    },
  ];

  if (xondo.length >= 2) {
    const parts = xondo.map((r) => `${r.token.symbol} is issued by ${r.issuer}`);
    faqs.push({
      q: `What is the difference between xStocks and Ondo for ${g.name}?`,
      a: `${parts.join('. ')}. This page compares their live price, premium vs the share, liquidity, holders and custody side by side.`,
    });
  } else if (g.issuers.length >= 2) {
    faqs.push({
      q: `Which issuers offer tokenized ${g.name} on Solana?`,
      a: `${g.name} is tokenized by ${g.issuers.join(', ')}. Open each token page from the table to see price, mint and trade links.`,
    });
  }

  if (uniqueCustody.length) {
    faqs.push({
      q: `Who holds custody of tokenized ${g.name}?`,
      a: `${uniqueCustody.join('. ')}. Custody is shown only where we have confirmed it; other issuers are left blank rather than guessed.`,
    });
  }

  faqs.push({
    q: `Where can I compare ${g.key} tokenized stocks on Solana?`,
    a: `This compare page at ${pageUrl} lists every official tokenized version of ${g.name} we track, including price, premium vs the share, liquidity, holders and custody.`,
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export { SITE_NAME, SITE_URL };
