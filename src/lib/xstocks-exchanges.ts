/**
 * Official CEX markets for xStocks. Static maps only — no runtime exchange
 * fetches and no extra dependencies (keeps the Pages worker under 25 MiB).
 *
 * Checked 6 Dec 2026:
 *  - Kraken: GET https://api.kraken.com/0/public/AssetPairs?aclass_base=tokenized_asset
 *    (assetVersion=1). Included: status `online` or `post_only`. Omitted: `*SPV`
 *    wrappers and `cancel_only` (WBDx on that date).
 *  - Bybit: GET https://api.bybit.com/v5/market/instruments-info?category=spot&symbolType=xstocks
 *    Included: status `Trading` only.
 *
 * No affiliate codes yet. Pass `ref` (or set KRAKEN_REF / BYBIT_REF) when we have one.
 */
import type { StockToken } from './tokens';

/** Set when Sal provides a Kraken referral / affiliate code. */
export const KRAKEN_REF: string | null = null;
/** Set when Sal provides a Bybit referral / affiliate code. */
export const BYBIT_REF: string | null = null;

function withRef(url: string, ref?: string | null): string {
  if (!ref) return url;
  return `${url}${url.includes('?') ? '&' : '?'}ref=${encodeURIComponent(ref)}`;
}

/** Official Kraken xStocks base symbols (non-SPV). */
export const KRAKEN_XSTOCKS: readonly string[] = [
  'AAOIx',
  'AAPLx',
  'ABBVx',
  'ABTx',
  'ACNx',
  'ADBEx',
  'AMATx',
  'AMBRx',
  'AMDx',
  'AMZNx',
  'ANETx',
  'ANTx',
  'APLDx',
  'APPx',
  'ARMx',
  'ASMLx',
  'ASTSx',
  'AVGOx',
  'AZNx',
  'BACx',
  'BEx',
  'BITXx',
  'BKRx',
  'BMNRx',
  'BOTx',
  'BRK.Bx',
  'BSPx',
  'BTBTx',
  'BTGOx',
  'CBRSx',
  'CEGx',
  'CLSKx',
  'CMCSAx',
  'COINx',
  'COPXx',
  'CORZx',
  'CRCLx',
  'CRMx',
  'CRWDx',
  'CRWVx',
  'CSCOx',
  'CVXx',
  'DAXx',
  'DELLx',
  'DFDVx',
  'DHRx',
  'ENHAx',
  'ETNx',
  'EWGx',
  'EWQx',
  'EWUx',
  'EWYx',
  'FAAAx',
  'FDXFx',
  'FEZx',
  'FGDLx',
  'FLBLx',
  'FLQMx',
  'FSMLx',
  'GDXx',
  'GEVx',
  'GLDx',
  'GLXYx',
  'GMEx',
  'GOOGLx',
  'GSx',
  'HIMSx',
  'HONx',
  'HOODx',
  'HUTx',
  'IBMx',
  'IEMGx',
  'IJRx',
  'INTCx',
  'IQMx',
  'IRENx',
  'ITAx',
  'IWMx',
  'JAAAx',
  'JMKEx',
  'JNJx',
  'JPMx',
  'JPSTx',
  'KLACx',
  'KOx',
  'KRAQx',
  'LINx',
  'LITEx',
  'LLYx',
  'LNGx',
  'LRCXx',
  'MARAx',
  'MCDx',
  'MDTx',
  'METAx',
  'MOOx',
  'MRKx',
  'MRNAx',
  'MRVLx',
  'MSFTx',
  'MSTRx',
  'MUx',
  'NBISx',
  'NETx',
  'NFLXx',
  'NLRx',
  'NVDAx',
  'NVOx',
  'OKLOx',
  'ONDSx',
  'OPENx',
  'ORCLx',
  'PALLx',
  'PANWx',
  'PEPx',
  'PFEx',
  'PGx',
  'PLTRx',
  'PLx',
  'PMx',
  'PPLTx',
  'PWRx',
  'PYPLx',
  'QQQx',
  'QUREx',
  'RBLXx',
  'RCATx',
  'RIOTx',
  'SATAx',
  'SBETx',
  'SCHFx',
  'SGOVx',
  'SHAZx',
  'SKHYx',
  'SLVx',
  'SMCIx',
  'SMHx',
  'SMRx',
  'SNDKx',
  'SOXLx',
  'SOXXx',
  'SPCEx',
  'SPCXx',
  'SPYx',
  'STRCx',
  'TBLLx',
  'TERx',
  'TEx',
  'TMOx',
  'TMUSx',
  'TONXx',
  'TQQQx',
  'TSLAx',
  'TSMx',
  'TWSTx',
  'UBERx',
  'UNHx',
  'URAx',
  'USARx',
  'USPXx',
  'UUUUx',
  'VCXx',
  'VGKx',
  'VIDAx',
  'VOOx',
  'VRTx',
  'VTIx',
  'VTx',
  'VUGx',
  'VXUSx',
  'Vx',
  'WENx',
  'WULFx',
  'XLEx',
  'XOMx',
  'XOPx',
  'YLDEx',
];

const KRAKEN_XSTOCKS_SET = new Set(KRAKEN_XSTOCKS);

/**
 * Official Kraken Pro xStocks spot market.
 * Pattern verified 6 Dec 2026: https://pro.kraken.com/app/trade/xstocks-aapl-usd
 * (and xstocks-brk.b-usd for BRK.Bx).
 */
export function getKrakenTradeUrl(
  token: Pick<StockToken, 'symbol' | 'provider'>,
  ref: string | null = KRAKEN_REF,
): string | null {
  if (token.provider !== 'xStocks') return null;
  if (!KRAKEN_XSTOCKS_SET.has(token.symbol)) return null;
  const slug = token.symbol.replace(/x$/i, '').toLowerCase();
  if (!slug) return null;
  return withRef(`https://pro.kraken.com/app/trade/xstocks-${slug}-usd`, ref);
}

/** Our xStocks symbol → official Bybit baseCoin (spot vs USDT). */
export const BYBIT_XSTOCKS: Record<string, string> = {
  'AAPLx': 'AAPLX',
  'AMZNx': 'AMZNX',
  'COINx': 'COINX',
  'CRCLx': 'CRCLX',
  'GOOGLx': 'GOOGLX',
  'HOODx': 'HOODX',
  'MCDx': 'MCDX',
  'METAx': 'METAX',
  'NVDAx': 'NVDAX',
  'SPCXx': 'SPCXX',
  'TSLAx': 'TSLAX',
};

/**
 * Official Bybit xStocks spot market.
 * Pattern verified 6 Dec 2026: https://www.bybit.com/trade/spot/AAPLX/USDT
 * (also live as /en/trade/spot/AAPLX/USDT).
 */
export function getBybitTradeUrl(
  token: Pick<StockToken, 'symbol' | 'provider'>,
  ref: string | null = BYBIT_REF,
): string | null {
  if (token.provider !== 'xStocks') return null;
  const base = BYBIT_XSTOCKS[token.symbol];
  if (!base) return null;
  return withRef(`https://www.bybit.com/trade/spot/${base}/USDT`, ref);
}
