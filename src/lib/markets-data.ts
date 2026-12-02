import { cache } from 'react';
import { fetchScreenerBundle } from './discover-tokens';
import { ALL_TOKENS, type StockToken } from './tokens';

/**
 * Live screener tokens unioned with the static list, keyed by mint.
 * Live rows win so exchange pages use the same coverage counts as /markets.
 */
export const loadMarketTokens = cache(async (): Promise<StockToken[]> => {
  let live: StockToken[] = [];
  try {
    const bundle = await fetchScreenerBundle();
    live = bundle.tokens;
  } catch {
    live = [];
  }
  const byMint = new Map<string, StockToken>();
  for (const t of ALL_TOKENS) {
    if (t.mint) byMint.set(t.mint, t);
  }
  for (const t of live) {
    if (t.mint) byMint.set(t.mint, t);
  }
  const extras = live.filter((t) => !t.mint);
  return extras.length ? [...byMint.values(), ...extras] : [...byMint.values()];
});
