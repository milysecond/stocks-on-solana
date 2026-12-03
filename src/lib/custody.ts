import type { TokenProvider } from './tokens';

export type Custodian = {
  /** Display name, e.g. "Alpaca Securities". */
  holder: string;
  /** Parenthetical qualifier, e.g. "FINRA broker-dealer". */
  qualifier?: string;
  /** Short supporting note shown under the holder line. */
  note?: string;
  source?: { href: string; label: string };
};

const ALPACA: Custodian = {
  holder: 'Alpaca Securities',
  qualifier: 'FINRA broker-dealer',
  note:
    'Alpaca custodies the shares behind 90%+ of tokenized stocks and was approved by FINRA in Dec 2026 to custody, clear and trade tokenized stocks.',
  source: {
    href: 'https://x.com/jacqmelinek/status/2128155565675204819',
    label: 'Source',
  },
};

/**
 * Issuer → custodian. Only list issuers where the custodian is confirmed.
 * Leave an issuer out (or set null) rather than guessing.
 */
export const ISSUER_CUSTODY: Partial<Record<TokenProvider, Custodian>> = {
  xStocks: ALPACA,
  Ondo: ALPACA,
};

export function getIssuerCustody(provider: string): Custodian | null {
  return ISSUER_CUSTODY[provider as TokenProvider] ?? null;
}

export function custodyHolderLine(c: Custodian): string {
  return c.qualifier ? `Shares held by: ${c.holder} (${c.qualifier})` : `Shares held by: ${c.holder}`;
}
