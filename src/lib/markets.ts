/**
 * Curated major cash-equity exchanges and their regular sessions.
 *
 * Hours are the official regular (continuous) session unless noted.
 * Pre/post windows are included only when the exchange publishes them
 * as official sessions. Holidays and early closes are out of scope for v1.
 *
 * lastVerified is the calendar date the official source was checked
 * (Australia/Melbourne).
 */

export type Region = 'Americas' | 'EMEA' | 'APAC';

/** JS getDay(): 0 Sunday … 6 Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type HoursWindow = {
  /** Minutes from local midnight. */
  open: number;
  close: number;
};

export type DayHours = {
  days: readonly Weekday[];
  regular: readonly HoursWindow[];
  pre?: HoursWindow;
  post?: HoursWindow;
};

export type StockExchange = {
  id: string;
  name: string;
  shortName: string;
  mic: string;
  countryCode: string;
  countryName: string;
  city: string;
  region: Region;
  timeZone: string;
  /** Default hours (used on every trading day unless an override matches). */
  hours: DayHours;
  /** Friday or other weekday-specific sessions (e.g. IDX). */
  hoursOverrides?: readonly DayHours[];
  officialSource: string;
  lastVerified: string;
  /** Manual flag: tokens for this market are expected, but not listed yet. */
  comingSoon?: boolean;
  notes?: string;
};

export type CountryInfo = {
  code: string;
  name: string;
  region: Region;
  exchanges: StockExchange[];
};

export const LAST_VERIFIED = '2026-12-03';

export const MON_FRI: readonly Weekday[] = [1, 2, 3, 4, 5];
export const SUN_THU: readonly Weekday[] = [0, 1, 2, 3, 4];

export function hm(hours: number, minutes = 0): number {
  return hours * 60 + minutes;
}

export function formatHm(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatWindows(windows: readonly HoursWindow[]): string {
  return windows.map((w) => `${formatHm(w.open)}–${formatHm(w.close)}`).join(', ');
}

const V = LAST_VERIFIED;

export const EXCHANGES: readonly StockExchange[] = [
  {
    id: 'nyse',
    name: 'New York Stock Exchange',
    shortName: 'NYSE',
    mic: 'XNYS',
    countryCode: 'us',
    countryName: 'United States',
    city: 'New York',
    region: 'Americas',
    timeZone: 'America/New_York',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9, 30), close: hm(16) }],
    },
    officialSource: 'https://www.nyse.com/trade/hours-calendars',
    lastVerified: V,
    notes:
      'Core session 09:30–16:00 ET (Tape A). Official pre-opening is order entry from 06:30, queued until the 09:30 opening auction — not a continuous pre-market on NYSE itself. Late sessions are on NYSE Arca / NYSE American (16:00–20:00 ET), not the NYSE listing market.',
  },
  {
    id: 'nasdaq',
    name: 'Nasdaq Stock Market',
    shortName: 'Nasdaq',
    mic: 'XNAS',
    countryCode: 'us',
    countryName: 'United States',
    city: 'New York',
    region: 'Americas',
    timeZone: 'America/New_York',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9, 30), close: hm(16) }],
      pre: { open: hm(4), close: hm(9, 30) },
      post: { open: hm(16), close: hm(20) },
    },
    officialSource: 'https://www.nasdaq.com/market-activity/stock-market-holiday-schedule',
    lastVerified: V,
    notes: 'Official regular session 09:30–16:00 ET. Pre-market 04:00–09:30 and after-hours 16:00–20:00 ET. Broker windows can differ.',
  },
  {
    id: 'tsx',
    name: 'Toronto Stock Exchange',
    shortName: 'TSX',
    mic: 'XTSE',
    countryCode: 'ca',
    countryName: 'Canada',
    city: 'Toronto',
    region: 'Americas',
    timeZone: 'America/Toronto',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9, 30), close: hm(16) }],
      pre: { open: hm(7), close: hm(9, 30) },
    },
    officialSource: 'https://www.tsx.com/en/trading/calendars-and-trading-hours/trading-hours',
    lastVerified: V,
    notes: 'Pre-open 07:00–09:30 ET (orders queued). Continuous trading 09:30–16:00, with the market-on-close facility 15:50–16:00.',
  },
  {
    id: 'bmv',
    name: 'Bolsa Mexicana de Valores',
    shortName: 'BMV',
    mic: 'XMEX',
    countryCode: 'mx',
    countryName: 'Mexico',
    city: 'Mexico City',
    region: 'Americas',
    timeZone: 'America/Mexico_City',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(8, 30), close: hm(15) }],
      pre: { open: hm(8), close: hm(8, 30) },
    },
    officialSource:
      'https://www.bmv.com.mx/docs-pub/MARCO_NORMATIVO/CTEN_MERMO/20230321_V1.87%20Manual%20Operativo%20BMV%20(ING).pdf',
    lastVerified: V,
    notes:
      'From the official English Trading Manual (effective 23 Mar 2023): opening auctions 08:00–08:29:59 and continuous trading 08:30–15:00 Mexico City time. Later Spanish circulars sometimes shift the clock to stay aligned with US equities during US daylight saving; that seasonal change is not in the English manual we verified, so v1 keeps 08:30–15:00 year-round.',
  },
  {
    id: 'b3',
    name: 'B3 (Brasil Bolsa Balcão)',
    shortName: 'B3',
    mic: 'BVMF',
    countryCode: 'br',
    countryName: 'Brazil',
    city: 'São Paulo',
    region: 'Americas',
    timeZone: 'America/Sao_Paulo',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(10), close: hm(17, 55) }],
      pre: { open: hm(9, 45), close: hm(10) },
      post: { open: hm(18, 25), close: hm(18, 45) },
    },
    officialSource:
      'https://www.b3.com.br/en_us/solutions/platforms/puma-trading-system/for-members-and-traders/trading-hours/',
    lastVerified: V,
    notes:
      'Cash market (equities, odd lots, investment funds, OTC): pre-opening 09:45–10:00, continuous trading 10:00–17:55, closing call 17:55–18:00, after-market 18:25–18:45 (America/Sao_Paulo).',
  },
  {
    id: 'lse',
    name: 'London Stock Exchange',
    shortName: 'LSE',
    mic: 'XLON',
    countryCode: 'gb',
    countryName: 'United Kingdom',
    city: 'London',
    region: 'EMEA',
    timeZone: 'Europe/London',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(8), close: hm(16, 30) }],
    },
    officialSource: 'https://www.londonstockexchange.com/en/resources/markets-products/business-days',
    lastVerified: V,
    notes:
      'Regular continuous trading 08:00–16:30 Europe/London. Opening and closing auctions sit just outside this window. The linked official business-days table is also the source for the site’s LSE holiday clock (holidays are not applied on /markets in v1).',
  },
  {
    id: 'euronext-paris',
    name: 'Euronext Paris',
    shortName: 'Euronext Paris',
    mic: 'XPAR',
    countryCode: 'fr',
    countryName: 'France',
    city: 'Paris',
    region: 'EMEA',
    timeZone: 'Europe/Paris',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9), close: hm(17, 30) }],
    },
    officialSource: 'https://live.euronext.com/en/product/equities/FR0000120271-XPAR',
    lastVerified: V,
    notes:
      'Official Euronext cash “Trading Characteristics” factsheet: Continuous 09:00–17:30 (same published cash hours as other Euronext continental markets). Verified from the live factsheet block on an XPAR listing.',
  },
  {
    id: 'euronext-amsterdam',
    name: 'Euronext Amsterdam',
    shortName: 'Euronext Amsterdam',
    mic: 'XAMS',
    countryCode: 'nl',
    countryName: 'Netherlands',
    city: 'Amsterdam',
    region: 'EMEA',
    timeZone: 'Europe/Amsterdam',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9), close: hm(17, 30) }],
    },
    officialSource: 'https://live.euronext.com/en/product/equities/FR0000120271-XPAR',
    lastVerified: V,
    notes:
      'Same official Euronext cash continuous session (09:00–17:30) published on the Euronext trading-characteristics factsheet. Time zone is Europe/Amsterdam (CET/CEST, aligned with Paris).',
  },
  {
    id: 'euronext-oslo',
    name: 'Euronext Oslo (Oslo Børs)',
    shortName: 'Oslo Børs',
    mic: 'XOSL',
    countryCode: 'no',
    countryName: 'Norway',
    city: 'Oslo',
    region: 'EMEA',
    timeZone: 'Europe/Oslo',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9), close: hm(16) }],
    },
    officialSource: 'https://live.euronext.com/en/product/equities/FR0000120271-XPAR',
    lastVerified: V,
    notes: 'The same official factsheet lists a shorter Oslo cash session: “Continuous Oslo 09:00–16:00”.',
  },
  {
    id: 'xetra',
    name: 'Xetra (Deutsche Börse)',
    shortName: 'Xetra',
    mic: 'XETR',
    countryCode: 'de',
    countryName: 'Germany',
    city: 'Frankfurt',
    region: 'EMEA',
    timeZone: 'Europe/Berlin',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9), close: hm(17, 30) }],
      pre: { open: hm(8), close: hm(8, 55) },
      post: { open: hm(17, 30), close: hm(22) },
    },
    officialSource:
      'https://www.cashmarket.deutsche-boerse.com/cash-en/trading/trading-calendar-and-trading-hours',
    lastVerified: V,
    notes:
      'Official: trading on Xetra is Monday–Friday 09:00–17:30 CET. The Extended Xetra Retail Service adds early trading 08:00–08:55 and late trading from 17:30 (after the close / trade-at-close) to 22:00 CET.',
  },
  {
    id: 'six',
    name: 'SIX Swiss Exchange',
    shortName: 'SIX',
    mic: 'XSWX',
    countryCode: 'ch',
    countryName: 'Switzerland',
    city: 'Zurich',
    region: 'EMEA',
    timeZone: 'Europe/Zurich',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9), close: hm(17, 30) }],
    },
    officialSource:
      'https://www.six-group.com/dam/download/the-swiss-stock-exchange/trading/trading-provisions/regulation/trading-guides/trading-hours.pdf',
    lastVerified: V,
    notes:
      'Official Trading Hours PDF (valid as of 1 October 2026): equity opening auction at 09:00, start of closing auction 17:20, end of trading 17:30 (Blue Chip / Mid- and Small-Cap / Sparks). Continuous book therefore runs 09:00–17:30 Europe/Zurich.',
  },
  {
    id: 'jse',
    name: 'Johannesburg Stock Exchange',
    shortName: 'JSE',
    mic: 'XJSE',
    countryCode: 'za',
    countryName: 'South Africa',
    city: 'Johannesburg',
    region: 'EMEA',
    timeZone: 'Africa/Johannesburg',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9), close: hm(17) }],
      pre: { open: hm(7), close: hm(9) },
    },
    officialSource:
      'https://www.jse.co.za/sites/default/files/media/documents/jse-factsheeteqm/JSE%20Factsheet_EQM.pdf',
    lastVerified: V,
    notes:
      'Official Equity Market factsheet: for the main ZA01/ZA02 segments, continuous trading runs 09:00–16:50, with the closing auction 16:50–17:00. v1 treats the regular session as 09:00–17:00 including the close. Opening auction is 08:30–09:00; start-of-trading from 07:00 on some segments.',
  },
  {
    id: 'tadawul',
    name: 'Saudi Exchange (Tadawul)',
    shortName: 'Tadawul',
    mic: 'XSAU',
    countryCode: 'sa',
    countryName: 'Saudi Arabia',
    city: 'Riyadh',
    region: 'EMEA',
    timeZone: 'Asia/Riyadh',
    hours: {
      days: SUN_THU,
      regular: [{ open: hm(10), close: hm(15) }],
      pre: { open: hm(9, 30), close: hm(10) },
      post: { open: hm(15), close: hm(15, 20) },
    },
    officialSource:
      'https://www.saudiexchange.sa/wps/portal/saudiexchange/rules-guidance/capital-market-overview/trading-cycle-and-times',
    lastVerified: V,
    notes:
      'Official: trading days Sunday–Thursday (except kingdom holidays). Opening auction 09:30–10:00, market open 10:00–15:00, closing auction 15:00–15:10, trade-at-last 15:10–15:20 (Asia/Riyadh). The open and close can vary by up to 30 seconds.',
  },
  {
    id: 'dfm',
    name: 'Dubai Financial Market',
    shortName: 'DFM',
    mic: 'XDFM',
    countryCode: 'ae',
    countryName: 'United Arab Emirates',
    city: 'Dubai',
    region: 'EMEA',
    timeZone: 'Asia/Dubai',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(10), close: hm(14, 45) }],
      pre: { open: hm(9, 30), close: hm(10) },
      post: { open: hm(14, 45), close: hm(15) },
    },
    officialSource: 'https://www.dfm.ae/investing/services/how-to-trade',
    lastVerified: V,
    notes:
      'Official DFM hours: pre-opening 09:30–10:00, trading session 10:00–14:45, pre-closing 14:45–14:55, trade-at-last 14:55–15:00 (Asia/Dubai). The how-to-trade page does not spell out weekdays; v1 uses Monday–Friday, which matches the UAE working week after the 2022 weekend change and ADX’s own 2026 National Day notice (closed Wed 2–Thu 3 Dec, resumes Friday 4 Dec).',
  },
  {
    id: 'asx',
    name: 'Australian Securities Exchange',
    shortName: 'ASX',
    mic: 'XASX',
    countryCode: 'au',
    countryName: 'Australia',
    city: 'Sydney',
    region: 'APAC',
    timeZone: 'Australia/Sydney',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(10), close: hm(16) }],
      pre: { open: hm(7), close: hm(10) },
    },
    officialSource:
      'https://www.asx.com.au/markets/market-resources/trading-hours-calendar/cash-market-trading-hours',
    lastVerified: V,
    comingSoon: true,
    notes:
      'Official cash-market phases (Sydney time): pre-open 07:00–09:59, opening auction around 09:59, normal trading from about 09:59:45 (randomised) to 16:00, then pre-CSPA and a closing auction from 16:10. v1 shows the regular session as 10:00–16:00. Tokenised ASX names are flagged coming soon.',
  },
  {
    id: 'hkex',
    name: 'Hong Kong Exchanges and Clearing',
    shortName: 'HKEX',
    mic: 'XHKG',
    countryCode: 'hk',
    countryName: 'Hong Kong',
    city: 'Hong Kong',
    region: 'APAC',
    timeZone: 'Asia/Hong_Kong',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9, 30), close: hm(16) }],
      pre: { open: hm(9), close: hm(9, 30) },
      post: { open: hm(16), close: hm(16, 10) },
    },
    officialSource:
      'https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market?sc_lang=en',
    lastVerified: V,
    notes:
      'Official full-day continuous trading is Morning 09:30–12:00, Extended Morning 12:00–13:00, and Afternoon 13:00–16:00, so there is no lunch break on a normal day. Pre-opening auction 09:00–09:30; closing auction 16:00 to a random close between 16:08 and 16:10. Half days (eves of Christmas, New Year and Lunar New Year) have no extended morning or afternoon session — holidays/early closes are not modelled in v1.',
  },
  {
    id: 'sse',
    name: 'Shanghai Stock Exchange',
    shortName: 'SSE',
    mic: 'XSHG',
    countryCode: 'cn',
    countryName: 'China',
    city: 'Shanghai',
    region: 'APAC',
    timeZone: 'Asia/Shanghai',
    hours: {
      days: MON_FRI,
      regular: [
        { open: hm(9, 30), close: hm(11, 30) },
        { open: hm(13), close: hm(15) },
      ],
      pre: { open: hm(9, 15), close: hm(9, 25) },
    },
    officialSource:
      'https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market?sc_lang=en',
    lastVerified: V,
    notes:
      'Official SSE hours as published by HKEX for Stock Connect (Northbound): opening call 09:15–09:25, continuous morning 09:30–11:30, continuous afternoon 13:00–14:57, closing call 14:57–15:00. v1 treats the regular session as 09:30–11:30 and 13:00–15:00 including the close. SSE’s own English hours pages were not reachable at verification time.',
  },
  {
    id: 'szse',
    name: 'Shenzhen Stock Exchange',
    shortName: 'SZSE',
    mic: 'XSHE',
    countryCode: 'cn',
    countryName: 'China',
    city: 'Shenzhen',
    region: 'APAC',
    timeZone: 'Asia/Shanghai',
    hours: {
      days: MON_FRI,
      regular: [
        { open: hm(9, 30), close: hm(11, 30) },
        { open: hm(13), close: hm(15) },
      ],
      pre: { open: hm(9, 15), close: hm(9, 25) },
    },
    officialSource:
      'https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market?sc_lang=en',
    lastVerified: V,
    notes:
      'Same official SSE/SZSE hours as published by HKEX for Stock Connect (Northbound). SZSE’s own English hours pages were not reachable at verification time.',
  },
  {
    id: 'tse',
    name: 'Tokyo Stock Exchange (JPX)',
    shortName: 'TSE',
    mic: 'XTKS',
    countryCode: 'jp',
    countryName: 'Japan',
    city: 'Tokyo',
    region: 'APAC',
    timeZone: 'Asia/Tokyo',
    hours: {
      days: MON_FRI,
      regular: [
        { open: hm(9), close: hm(11, 30) },
        { open: hm(12, 30), close: hm(15, 30) },
      ],
    },
    officialSource: 'https://www.jpx.co.jp/english/equities/trading/domestic/01.html',
    lastVerified: V,
    notes:
      'Official: morning session 09:00–11:30, afternoon session 12:30–15:30 (Asia/Tokyo). Orders are accepted from 08:00 and from 12:05 for each session. The afternoon close was extended to 15:30 from 5 November 2024.',
  },
  {
    id: 'krx',
    name: 'Korea Exchange',
    shortName: 'KRX',
    mic: 'XKRX',
    countryCode: 'kr',
    countryName: 'South Korea',
    city: 'Seoul',
    region: 'APAC',
    timeZone: 'Asia/Seoul',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9), close: hm(15, 30) }],
      pre: { open: hm(7, 30), close: hm(9) },
      post: { open: hm(15, 40), close: hm(18) },
    },
    officialSource:
      'https://global.krx.co.kr/contents/GLB/01/0109/0109000000/guide_to_trading_in_the_korean_stock_market.pdf',
    lastVerified: V,
    notes:
      'Official Guide to Trading in the Korean Stock Market: regular session 09:00–15:30, quotation receiving 08:00–15:30, pre-hours trading 07:30–09:00, after-hours 15:40–18:00 (Asia/Seoul). Monday–Friday.',
  },
  {
    id: 'twse',
    name: 'Taiwan Stock Exchange',
    shortName: 'TWSE',
    mic: 'XTAI',
    countryCode: 'tw',
    countryName: 'Taiwan',
    city: 'Taipei',
    region: 'APAC',
    timeZone: 'Asia/Taipei',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9), close: hm(13, 30) }],
    },
    officialSource: 'https://twse-regulation.twse.com.tw/EN/law/DOC01.aspx?FLCODE=FL007304&FLNO=3',
    lastVerified: V,
    notes:
      'Official Operating Rules of the Taiwan Stock Exchange Corporation, Article 3: the centralized market trades from 09:00 to 13:30, unless otherwise provided. English text current as of 20 Oct 2025 (Chinese amendments through 18 Nov 2026).',
  },
  {
    id: 'sgx',
    name: 'Singapore Exchange',
    shortName: 'SGX',
    mic: 'XSES',
    countryCode: 'sg',
    countryName: 'Singapore',
    city: 'Singapore',
    region: 'APAC',
    timeZone: 'Asia/Singapore',
    hours: {
      days: MON_FRI,
      regular: [
        { open: hm(9), close: hm(12) },
        { open: hm(13), close: hm(17) },
      ],
      pre: { open: hm(8, 30), close: hm(9) },
      post: { open: hm(17), close: hm(17, 16) },
    },
    officialSource:
      'https://rulebook.sgx.com/rulebook/regulatory-notice-821-trading-hours-market-phases-application-market-phases-and-principles',
    lastVerified: V,
    notes:
      'Official SGX-ST Regulatory Notice 8.2.1: opening routine 08:30–09:00, morning trading 09:00–12:00, mid-day break 12:00–13:00, afternoon trading 13:00–17:00, closing routine 17:00–17:06, trade-at-close until 17:16 (Asia/Singapore).',
  },
  {
    id: 'nse',
    name: 'National Stock Exchange of India',
    shortName: 'NSE',
    mic: 'XNSE',
    countryCode: 'in',
    countryName: 'India',
    city: 'Mumbai',
    region: 'APAC',
    timeZone: 'Asia/Kolkata',
    hours: {
      days: MON_FRI,
      regular: [{ open: hm(9, 15), close: hm(15, 30) }],
      pre: { open: hm(9), close: hm(9, 8) },
      post: { open: hm(15, 40), close: hm(16) },
    },
    officialSource: 'https://www.nse.in/static/market-data/market-timings',
    lastVerified: V,
    notes:
      'Official Market Timings (updated 11 Nov 2026): pre-open (regular) 09:00–09:08, normal / odd-lot market 09:15–15:30, closing session 15:40–16:00 (Asia/Kolkata).',
  },
  {
    id: 'set',
    name: 'The Stock Exchange of Thailand',
    shortName: 'SET',
    mic: 'XBKK',
    countryCode: 'th',
    countryName: 'Thailand',
    city: 'Bangkok',
    region: 'APAC',
    timeZone: 'Asia/Bangkok',
    hours: {
      days: MON_FRI,
      regular: [
        { open: hm(10), close: hm(12, 30) },
        { open: hm(14), close: hm(16, 30) },
      ],
      pre: { open: hm(9, 30), close: hm(10) },
    },
    officialSource: 'https://www.set.or.th/en/market/information/trading-procedure/trading-hours',
    lastVerified: V,
    notes:
      'Official: Monday–Friday. Pre-open I 09:30 until a random open T1 (09:55–10:00), morning trading until 12:30, intermission, pre-open II 13:30 until a random open T2 (13:55–14:00), afternoon trading until 16:30, then pre-close until a random close T3 (16:35–16:40). v1 uses 10:00–12:30 and 14:00–16:30 for the regular sessions.',
  },
  {
    id: 'idx',
    name: 'Indonesia Stock Exchange',
    shortName: 'IDX',
    mic: 'XIDX',
    countryCode: 'id',
    countryName: 'Indonesia',
    city: 'Jakarta',
    region: 'APAC',
    timeZone: 'Asia/Jakarta',
    hours: {
      days: [1, 2, 3, 4],
      regular: [
        { open: hm(9), close: hm(12) },
        { open: hm(13, 30), close: hm(15, 50) },
      ],
      pre: { open: hm(8, 45), close: hm(9) },
      post: { open: hm(15, 50), close: hm(16, 15) },
    },
    hoursOverrides: [
      {
        days: [5],
        regular: [{ open: hm(14), close: hm(15, 50) }],
        pre: { open: hm(8, 45), close: hm(9) },
        post: { open: hm(15, 50), close: hm(16, 15) },
      },
    ],
    officialSource: 'https://www.idx.co.id/en/products-services/trading-hours-and-mechanism',
    lastVerified: V,
    notes:
      'Official Regular Market hours under Board Decree Kep-00158/BEI/10-2026: Monday–Thursday Session I 09:00–12:00 and Session II 13:30–15:49:59; Friday Session II 14:00–15:49:59; pre-opening 08:45–09:00 and pre-closing / post 15:50–16:15 on all weekdays. The Friday Session I close was not clearly shown in the official table we retrieved, so Friday morning is not marked open in v1 (afternoon Friday is).',
  },
];

export const EXCHANGE_BY_ID: ReadonlyMap<string, StockExchange> = new Map(
  EXCHANGES.map((e) => [e.id, e]),
);

export function getExchange(id: string): StockExchange | undefined {
  return EXCHANGE_BY_ID.get(id.toLowerCase());
}

export function getCountries(): CountryInfo[] {
  const by = new Map<string, CountryInfo>();
  for (const ex of EXCHANGES) {
    const existing = by.get(ex.countryCode);
    if (existing) {
      existing.exchanges.push(ex);
    } else {
      by.set(ex.countryCode, {
        code: ex.countryCode,
        name: ex.countryName,
        region: ex.region,
        exchanges: [ex],
      });
    }
  }
  const regionOrder: Region[] = ['Americas', 'EMEA', 'APAC'];
  return [...by.values()].sort((a, b) => {
    const r = regionOrder.indexOf(a.region) - regionOrder.indexOf(b.region);
    if (r !== 0) return r;
    return a.name.localeCompare(b.name);
  });
}

export function getCountry(code: string): CountryInfo | undefined {
  return getCountries().find((c) => c.code === code.toLowerCase());
}

export function getDayHours(ex: StockExchange, weekday: number): DayHours | null {
  const override = ex.hoursOverrides?.find((h) => h.days.includes(weekday as Weekday));
  const hours = override ?? ex.hours;
  if (!hours.days.includes(weekday as Weekday)) return null;
  return hours;
}

export function marketPath(ex: Pick<StockExchange, 'countryCode' | 'id'>): string {
  return `/markets/${ex.countryCode}/${ex.id}`;
}

export function countryPath(code: string): string {
  return `/markets/${code.toLowerCase()}`;
}

export type MarketState = 'open' | 'lunch' | 'pre' | 'post' | 'closed';

export type MarketStatus = {
  state: MarketState;
  label: string;
  weekday: number;
  localMins: number;
  /** Regular sessions for this local day, if it is a trading day. */
  hours: DayHours | null;
  regularLabel: string;
  tradingDay: boolean;
};

type Civil = { year: number; month: number; day: number; mins: number };

function zonedParts(now: Date, timeZone: string): Civil {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const read = (type: string) => parts.find((p) => p.type === type)?.value ?? '0';
  let hour = Number(read('hour'));
  if (hour === 24) hour = 0;
  return {
    year: Number(read('year')),
    month: Number(read('month')),
    day: Number(read('day')),
    mins: hour * 60 + Number(read('minute')),
  };
}

function weekdayIndex(civil: Pick<Civil, 'year' | 'month' | 'day'>): number {
  return new Date(Date.UTC(civil.year, civil.month - 1, civil.day)).getUTCDay();
}

function inWindow(mins: number, w: HoursWindow): boolean {
  return mins >= w.open && mins < w.close;
}

export function getMarketStatus(ex: StockExchange, now = new Date()): MarketStatus {
  const civil = zonedParts(now, ex.timeZone);
  const weekday = weekdayIndex(civil);
  const hours = getDayHours(ex, weekday);
  const regularLabel = hours ? formatWindows(hours.regular) : formatWindows(ex.hours.regular);

  if (!hours) {
    return {
      state: 'closed',
      label: 'Closed',
      weekday,
      localMins: civil.mins,
      hours: null,
      regularLabel,
      tradingDay: false,
    };
  }

  if (hours.regular.some((w) => inWindow(civil.mins, w))) {
    return {
      state: 'open',
      label: 'Open',
      weekday,
      localMins: civil.mins,
      hours,
      regularLabel,
      tradingDay: true,
    };
  }

  const sorted = [...hours.regular].sort((a, b) => a.open - b.open);
  for (let i = 0; i < sorted.length - 1; i++) {
    if (civil.mins >= sorted[i].close && civil.mins < sorted[i + 1].open) {
      return {
        state: 'lunch',
        label: 'Lunch',
        weekday,
        localMins: civil.mins,
        hours,
        regularLabel,
        tradingDay: true,
      };
    }
  }

  if (hours.pre && inWindow(civil.mins, hours.pre)) {
    return {
      state: 'pre',
      label: 'Pre-open',
      weekday,
      localMins: civil.mins,
      hours,
      regularLabel,
      tradingDay: true,
    };
  }
  if (hours.post && inWindow(civil.mins, hours.post)) {
    return {
      state: 'post',
      label: 'After hours',
      weekday,
      localMins: civil.mins,
      hours,
      regularLabel,
      tradingDay: true,
    };
  }

  return {
    state: 'closed',
    label: 'Closed',
    weekday,
    localMins: civil.mins,
    hours,
    regularLabel,
    tradingDay: true,
  };
}

function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const num = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? '0');
  let hour = num('hour');
  if (hour === 24) hour = 0;
  const asUtc = Date.UTC(num('year'), num('month') - 1, num('day'), hour, num('minute'), num('second'));
  return asUtc - instant.getTime();
}

function zonedCivilToUtc(
  civil: Pick<Civil, 'year' | 'month' | 'day'>,
  mins: number,
  timeZone: string,
): Date {
  const utcGuess = Date.UTC(
    civil.year,
    civil.month - 1,
    civil.day,
    Math.floor(mins / 60),
    mins % 60,
    0,
  );
  const offsetGuess = zoneOffsetMs(new Date(utcGuess), timeZone);
  let result = utcGuess - offsetGuess;
  const offsetResult = zoneOffsetMs(new Date(result), timeZone);
  if (offsetResult !== offsetGuess) result = utcGuess - offsetResult;
  return new Date(result);
}

function clockInZone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  let hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  if (hour === '24') hour = '00';
  return `${hour.padStart(2, '0')}:${minute}`;
}

function weekdayName(date: Date, timeZone: string): string {
  return (
    new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' })
      .formatToParts(date)
      .find((p) => p.type === 'weekday')?.value ?? ''
  );
}

/** Regular-session clock in another timezone, or null when it matches the venue clock. */
export function viewerHoursLabel(
  ex: StockExchange,
  viewerZone: string,
  now = new Date(),
): string | null {
  if (!viewerZone || viewerZone === ex.timeZone) return null;
  const civil = zonedParts(now, ex.timeZone);
  const hours = getDayHours(ex, weekdayIndex(civil)) ?? ex.hours;
  const parts = hours.regular.map((w) => {
    const openAt = zonedCivilToUtc(civil, w.open, ex.timeZone);
    const closeAt = zonedCivilToUtc(civil, w.close, ex.timeZone);
    const openT = clockInZone(openAt, viewerZone);
    const closeT = clockInZone(closeAt, viewerZone);
    const openDay = weekdayName(openAt, viewerZone);
    const venueDay = weekdayName(openAt, ex.timeZone);
    const closeDay = weekdayName(closeAt, viewerZone);
    if (openDay === closeDay && openDay === venueDay) return `${openT}–${closeT}`;
    if (openDay === closeDay) return `${openDay} ${openT}–${closeT}`;
    return `${openDay} ${openT}–${closeDay} ${closeT}`;
  });
  const label = parts.join(', ');
  if (label === formatWindows(hours.regular)) return null;
  return label;
}

export function tradingDaysLabel(ex: StockExchange): string {
  const days = ex.hoursOverrides
    ? [...new Set([...ex.hours.days, ...ex.hoursOverrides.flatMap((h) => h.days)])].sort()
    : [...ex.hours.days];
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (days.join() === MON_FRI.join()) return 'Monday–Friday';
  if (days.join() === SUN_THU.join()) return 'Sunday–Thursday';
  if (days.length === 0) return '';
  if (days.length >= 2 && days.every((d, i) => i === 0 || d === days[i - 1] + 1)) {
    return `${names[days[0]]}–${names[days[days.length - 1]]}`;
  }
  return days.map((d) => names[d]).join(', ');
}

export const REGION_ORDER: Region[] = ['Americas', 'EMEA', 'APAC'];

export const HOLIDAY_NOTE =
  'Open/Closed badges on this page follow regular weekly sessions only and do not reflect public holidays or early closes. NYSE and LSE holidays for late 2026–2027 are applied to the homepage exchange clocks and to the session labels on the premium tracker.';
