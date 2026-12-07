import { underlyingTicker, type StockToken } from './tokens';
import { COINGECKO_MAP } from './coingecko-ids';
import { fetchScreenerBundle } from './discover-tokens';
import { cgGet, type CgMarketRow } from './cg';
import { equitySession, type EquitySession, type EquitySessionKind } from './market-hours';

export type PremiumRow = {
  symbol: string;
  name: string;
  provider: string;
  mint: string;
  ticker: string;
  cgPrice: number | null;
  cgUpdatedAt: string | null;
  jupPrice: number | null;
  refPrice: number;
  /** Where the share reference price comes from. */
  refSource: string;
  refFetchedAt: string;
  premiumCg: number | null;
  premiumJup: number | null;
  session: EquitySessionKind;
  sessionLabel: string;
  venue: 'NYSE' | 'LSE';
  holidayName: string | null;
};

export type PremiumHighlight = {
  symbol: string;
  name: string;
  premium: number;
  sessionLabel: string;
};

export type PremiumSummary = {
  us: EquitySession;
  lse: EquitySession;
  /** Tokens whose underlying cash market is not in its regular session. */
  closedCount: number;
  closedPremium: number;
  closedDiscount: number;
  biggestPremium: PremiumHighlight | null;
  biggestDiscount: PremiumHighlight | null;
};

export type PremiumResult = {
  rows: PremiumRow[];
  skipped: { total: number; noTokenPrice: number; noReference: number; leveraged: number };
  eligible: number;
  cgStatus: 'ok' | 'partial' | 'unavailable';
  referenceSource: string;
  fetchedAt: string;
  summary: PremiumSummary;
};

export const REFERENCE_SOURCE = 'Jupiter underlying share price (issuer reference)';

function venueOf(t: StockToken, quote?: 'USD' | 'GBP'): 'NYSE' | 'LSE' {
  if (t.venue === 'LSE' || t.quoteCurrency === 'GBP' || quote === 'GBP') return 'LSE';
  return 'NYSE';
}

function highlight(row: PremiumRow, premium: number): PremiumHighlight {
  return { symbol: row.symbol, name: row.name, premium, sessionLabel: row.sessionLabel };
}

export async function computePremiums(): Promise<PremiumResult> {
  const fetchedAt = new Date().toISOString();
  const now = new Date();
  const us = equitySession('NYSE', now);
  const lse = equitySession('LSE', now);

  const bundle = await fetchScreenerBundle().catch(() => null);
  const tokens = bundle?.tokens ?? [];
  const prices = bundle?.prices ?? {};

  // CoinGecko category markets stay as an extra column. Failures must not empty the page.
  const cg = new Map<string, CgMarketRow>();
  let ok = 0, fail = 0;
  for (const [cat, pages] of [['xstocks-ecosystem', 1], ['ondo-tokenized-assets', 2], ['securitize-ecosystem', 1]] as const) {
    for (let p = 1; p <= pages; p++) {
      try {
        const env = await cgGet<CgMarketRow[]>(`/coins/markets?vs_currency=usd&category=${cat}&order=market_cap_desc&per_page=250&page=${p}&sparkline=true&price_change_percentage=24h`, 300);
        for (const r of env.data) cg.set(r.id, r);
        ok++;
      } catch { fail++; }
    }
  }

  const skipped = { total: 0, noTokenPrice: 0, noReference: 0, leveraged: 0 };
  const rows: PremiumRow[] = [];
  for (const t of tokens) {
    if (t.provider === 'Shift') { skipped.leveraged++; continue; }
    const pr = prices[t.mint];
    const ref = pr?.stockPrice ?? null;
    if (!ref || ref <= 0) { skipped.noReference++; continue; }
    const jupPrice = pr?.price ?? null;
    const coinId = COINGECKO_MAP[t.mint]?.[0];
    const c = coinId ? cg.get(coinId) : undefined;
    const cgPrice = c?.current_price ?? null;
    if (jupPrice == null && cgPrice == null) { skipped.noTokenPrice++; continue; }

    const venue = venueOf(t, pr?.quoteCurrency);
    const sess = venue === 'LSE' ? lse : us;
    rows.push({
      symbol: t.symbol,
      name: t.name,
      provider: t.provider,
      mint: t.mint,
      ticker: underlyingTicker(t).replace(/\./g, '-'),
      cgPrice,
      cgUpdatedAt: c?.last_updated ?? null,
      jupPrice,
      refPrice: ref,
      refSource: REFERENCE_SOURCE,
      refFetchedAt: fetchedAt,
      premiumCg: cgPrice != null ? (cgPrice / ref - 1) * 100 : null,
      premiumJup: jupPrice != null ? (jupPrice / ref - 1) * 100 : null,
      session: sess.kind,
      sessionLabel: sess.holidayName && sess.kind === 'holiday' ? `Holiday · ${sess.holidayName}` : sess.label,
      venue,
      holidayName: sess.holidayName,
    });
  }
  skipped.total = skipped.noTokenPrice + skipped.noReference + skipped.leveraged;

  // Jupiter's token price can be off by orders of magnitude for thin or untraded pools
  // (e.g. HPEx printed ~$414k vs a ~$44 share). Keep those rows in the table, but leave
  // them out of the headline biggest-premium/discount so the summary stays meaningful.
  const SUMMARY_MAX_ABS_PREMIUM = 25;
  const closed = rows.filter((r) => r.session !== 'regular' && r.premiumJup != null);
  const headline = closed.filter((r) => Math.abs(r.premiumJup as number) <= SUMMARY_MAX_ABS_PREMIUM);
  let biggestPremium: PremiumHighlight | null = null;
  let biggestDiscount: PremiumHighlight | null = null;
  let closedPremium = 0;
  let closedDiscount = 0;
  for (const r of closed) {
    const p = r.premiumJup as number;
    if (p > 0) closedPremium++;
    else if (p < 0) closedDiscount++;
  }
  for (const r of headline) {
    const p = r.premiumJup as number;
    if (p > 0 && (!biggestPremium || p > biggestPremium.premium)) biggestPremium = highlight(r, p);
    if (p < 0 && (!biggestDiscount || p < biggestDiscount.premium)) biggestDiscount = highlight(r, p);
  }

  return {
    rows,
    skipped,
    eligible: tokens.length,
    cgStatus: fail === 0 ? 'ok' : ok > 0 ? 'partial' : 'unavailable',
    referenceSource: REFERENCE_SOURCE,
    fetchedAt,
    summary: {
      us,
      lse,
      closedCount: closed.length,
      closedPremium,
      closedDiscount,
      biggestPremium,
      biggestDiscount,
    },
  };
}
