import type { TokenProvider } from './tokens';

/**
 * Verified Shift / Tessera / Superstate mints. Provider badges and filters
 * only use these; a Jupiter `shift`/`tessera`/`superstate` tag is not enough
 * on its own.
 *
 * Sources (checked 4 Dec 2026):
 * - Shift Series Tokens directory: https://shiftrwa.gitbook.io/shift_education/tokenized-stocks-trade
 *   Official icons/metadata: https://tokens-data.shiftrwa.xyz/tokens/<TICKER>.png
 *   Trade listing: https://www.shiftrwa.xyz/trade
 *   Note: the docs table lists HMtf…SHFT as SPCX2L, but that mint's on-chain
 *   metadata is SPCX1L (1 holder). The live SPCX2L mint BcVD…SHFT is listed
 *   on the official trade page, served from Shift's token CDN, and is the
 *   one in Jupiter's stocks feed.
 * - Tessera on-chain programs: https://docs.tessera.pe/technicals/on-chain-programs
 * - Superstate / Galaxy IR: https://investor.galaxy.com/ir-resources/tokenized-glxy-shares
 *   (mint 2HehXG149TXuVptQhbiWAWDjbbuCsXSAtLTB5wc2aajK)
 */
export const VERIFIED_ISSUER_MINTS: Record<string, TokenProvider> = {
  // Shift
  '6afjZE5Qv9WF5K1adBgTxtWyenJ7ZerH6BVAzmoSHFT': 'Shift', // TSL2L
  'bNPXng6hSVas7LWiNQyvpGcPYtY1ZmFY6WP49ymSHFT': 'Shift', // TSL1S
  'Hyhxfb6riaqCV333GynmnCXCEQK3goTznFj7k4dSHFT': 'Shift', // SOX3L
  '7GoxZQ7gCh1mg1b3AUqd7cyPqiUp4y2NRxM9A5zSHFT': 'Shift', // SOX3S
  '12y35E6btjazuaSjjwq99MobbycbkFsFvm8s5QpaSHFT': 'Shift', // SPX3L
  '67ik3PpEXBJA1km29rZMMKwhgvvjrKpNMoaZyTsSHFT': 'Shift', // SPX3S
  'BcVDiSc5DTp8imZE4Nx2abUhhgA3KCxJ4M5g7aHLSHFT': 'Shift', // SPCX2L (live / official CDN)
  'FtBpBcLU4Epjm2nnuQNRYGkFM6jfsXrcGKJSiKCtSHFT': 'Shift', // SPCX2S
  // Tessera
  'TSPXcLV76s6V2zDiZQ18kBfcbnjaE2ZzNT3ga2Pd99v': 'Tessera', // tSpaceX
  'oPAiAikWTaFj9RYoRFD35ccfwhnMcB3ThgBZRHSkjTZ': 'Tessera', // tOpenAI
  'TKLSidmLVt3cqGaaodG8tyRzoANfQwoh67AccjmubeZ': 'Tessera', // tKalshi
  // Superstate Opening Bell
  '2HehXG149TXuVptQhbiWAWDjbbuCsXSAtLTB5wc2aajK': 'Superstate', // GLXY
};

/** Issuers that get a home-screener filter chip and a row/card/popup badge. */
export const BADGED_ISSUERS = ['Shift', 'Tessera', 'Superstate'] as const;
export type BadgedIssuer = (typeof BADGED_ISSUERS)[number];

export const ISSUER_COLOR: Record<BadgedIssuer, string> = {
  Shift: '#7CFF6B',
  Tessera: '#D4A017',
  Superstate: '#4ADE80',
};

export const ISSUER_HOME: Record<BadgedIssuer, string> = {
  Shift: 'https://www.shiftrwa.xyz/',
  Tessera: 'https://tessera.pe/',
  Superstate: 'https://www.superstate.com/',
};

export function providerFromVerifiedMint(mint: string | undefined): TokenProvider | null {
  if (!mint) return null;
  return VERIFIED_ISSUER_MINTS[mint] ?? null;
}

export function isBadgedIssuer(provider: string): provider is BadgedIssuer {
  return (BADGED_ISSUERS as readonly string[]).includes(provider);
}

/** Shift Series Tokens are leveraged or inverse wrappers (1x short, 2x, 3x). */
export function isLeveragedWrapper(nameOrSymbol: string): boolean {
  return /\b(\d+(\.\d+)?x|leveraged|inverse|long|short)\b/i.test(nameOrSymbol);
}

export function showLeveragedNote(provider: string, name?: string, symbol?: string): boolean {
  if (provider !== 'Shift') return false;
  return isLeveragedWrapper(`${name ?? ''} ${symbol ?? ''}`);
}
