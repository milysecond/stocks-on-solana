import { XSTOCKS_UK } from './xstocks-uk';
import { SECURITIZE_TOKENS } from './securitize';
import { BACKPACK_STOCK_BY_MINT } from './backpack-stocks';
import { SUNRISE_NEW_STOCKS } from './sunrise';

export type TokenProvider =
  | 'xStocks'
  | 'Sunrise'      // Backpack Securities via Sunrise
  | 'Ondo'
  | 'PreStocks'
  | 'Shift'
  | 'Tessera'
  | 'Superstate'
  | 'Securitize'
  | 'Backpack'     // legacy alias — prefer Sunrise
  | 'Other';

export type QuoteCurrency = 'USD' | 'GBP';
export type ListingVenue = 'LSE' | 'NYSE' | 'NASDAQ';

export interface StockToken {
  symbol: string;
  name: string;
  mint: string;
  provider: TokenProvider;
  sector?: string;
  company?: string; // shared key for bundling same company across providers
  /** Currency of the underlying exchange print. On-chain marks stay USD. */
  quoteCurrency?: QuoteCurrency;
  /** Cash venue for the underlying share. Absent means a US listing. */
  venue?: ListingVenue;
  /** IANA zone for that venue's regular session. */
  timezone?: string;
}

// ─── xStocks (102 tokens) ──────────────────────────────────────────────────────

export const XSTOCKS: StockToken[] = [
  // Tech
  { symbol: 'AAPLx', name: 'Apple', mint: 'XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp', provider: 'xStocks', sector: 'Tech', company: 'AAPL' },
  { symbol: 'MSFTx', name: 'Microsoft', mint: 'XspzcW1PRtgf6Wj92HCiZdjzKCyFekVD8P5Ueh3dRMX', provider: 'xStocks', sector: 'Tech', company: 'MSFT' },
  { symbol: 'NVDAx', name: 'NVIDIA', mint: 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh', provider: 'xStocks', sector: 'Tech', company: 'NVDA' },
  { symbol: 'AMZNx', name: 'Amazon', mint: 'Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'METAx', name: 'Meta', mint: 'Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'GOOGLx', name: 'Alphabet', mint: 'XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN', provider: 'xStocks', sector: 'Tech', company: 'GOOGL' },
  { symbol: 'ACNx', name: 'Accenture', mint: 'Xs5UJzmCRQ8DWZjskExdSQDnbE6iLkRu2jjrRAB1JSU', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'INTCx', name: 'Intel', mint: 'XshPgPdXFRWB8tP1j82rebb2Q9rPgGX37RuqzohmArM', provider: 'xStocks', sector: 'Tech', company: 'INTC' },
  { symbol: 'ORCLx', name: 'Oracle', mint: 'XsjFwUPiLofddX5cWFHW35GCbXcSu1BCUGfxoQAQjeL', provider: 'xStocks', sector: 'Tech', company: 'ORCL' },
  { symbol: 'CSCOx', name: 'Cisco', mint: 'Xsr3pdLQyXvDJBFgpR5nexCEZwXvigb8wbPYp4YoNFf', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'AVGOx', name: 'Broadcom', mint: 'XsgSaSvNSqLTtFuyWPBhK9196Xb9Bbdyjj4fH3cPJGo', provider: 'xStocks', sector: 'Tech', company: 'AVGO' },
  { symbol: 'MRVLx', name: 'Marvell Technology', mint: 'XsuxRGDzbLjnJ72v74b7p9VY6N66uYgTCyfwwRjVCJA', provider: 'xStocks', sector: 'Tech' },


  // EV
  { symbol: 'TSLAx', name: 'Tesla', mint: 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB', provider: 'xStocks', sector: 'EV' },

  // Crypto
  { symbol: 'COINx', name: 'Coinbase', mint: 'Xs7ZdzSHLU9ftNJsii5fCeJhoRWSC32SQGzGQtePxNu', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'CRCLx', name: 'Circle', mint: 'XsueG8BtpquVJX9LVLLEGuViXUungE6WmK5YZ3p3bd1', provider: 'xStocks', sector: 'Crypto', company: 'CRCL' },
  { symbol: 'MSTRx', name: 'MicroStrategy', mint: 'XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'DFDVx', name: 'DeFi Dev Corp', mint: 'Xs2yquAgsHByNzx68WJC55WHjHBvG9JsMB7CWjTLyPy', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'AMBRx', name: 'Amber', mint: 'XsaQTCgebC2KPbf27KUhdv5JFvHhQ4GDAPURwrEhAzb', provider: 'xStocks', sector: 'Crypto' },

  // Finance
  { symbol: 'HOODx', name: 'Robinhood', mint: 'XsvNBAYkrDRNhA7wPHQfX3ZUXZyZLdnCQDfHZ56bzpg', provider: 'xStocks', sector: 'Finance' },
  { symbol: 'BRK.Bx', name: 'Berkshire Hathaway', mint: 'Xs6B6zawENwAbWVi7w92rjazLuAr5Az59qgWKcNb45x', provider: 'xStocks', sector: 'Finance' },
  { symbol: 'MAx', name: 'Mastercard', mint: 'XsApJFV9MAktqnAc6jqzsHVujxkGm9xcSUffaBoYLKC', provider: 'xStocks', sector: 'Finance' },
  { symbol: 'JPMx', name: 'JPMorgan', mint: 'XsMAqkcKsUewDrzVkait4e5u4y8REgtyS7jWgCpLV2C', provider: 'xStocks', sector: 'Finance', company: 'JPM' },
  { symbol: 'Vx', name: 'Visa', mint: 'XsqgsbXwWogGJsNcVZ3TyVouy2MbTkfCFhCGGGcQZ2p', provider: 'xStocks', sector: 'Finance' },

  // Media
  { symbol: 'NFLXx', name: 'Netflix', mint: 'XsEH7wWfJJu2ZT3UCFeVfALnVA6CP5ur7Ee11KmzVpL', provider: 'xStocks', sector: 'Media', company: 'NFLX' },
  { symbol: 'CMCSAx', name: 'Comcast', mint: 'XsvKCaNsxg2GN8jjUmq71qukMJr7Q1c5R2Mk9P8kcS8', provider: 'xStocks', sector: 'Media' },

  // Consumer
  { symbol: 'MCDx', name: "McDonald's", mint: 'XsqE9cRRpzxcGKDXj1BJ7Xmg4GRhZoyY1KpmGSxAWT2', provider: 'xStocks', sector: 'Consumer', company: 'MCD' },
  { symbol: 'KOx', name: 'Coca-Cola', mint: 'XsaBXg8dU5cPM6ehmVctMkVqoiRG2ZjMo1cyBJ3AykQ', provider: 'xStocks', sector: 'Consumer', company: 'KO' },
  { symbol: 'WMTx', name: 'Walmart', mint: 'Xs151QeqTCiuKtinzfRATnUESM2xTU6V9Wy8Vy538ci', provider: 'xStocks', sector: 'Consumer', company: 'WMT' },
  { symbol: 'PGx', name: 'Procter & Gamble', mint: 'XsYdjDjNUygZ7yGKfQaB6TxLh2gC6RRjzLtLAGJrhzV', provider: 'xStocks', sector: 'Consumer', company: 'PG' },
  { symbol: 'PEPx', name: 'PepsiCo', mint: 'Xsv99frTRUeornyvCfvhnDesQDWuvns1M852Pez91vF', provider: 'xStocks', sector: 'Consumer' },

  // Health
  { symbol: 'UNHx', name: 'UnitedHealth', mint: 'XszvaiXGPwvk2nwb3o9C1CX4K6zH8sez11E6uyup6fe', provider: 'xStocks', sector: 'Health' },
  { symbol: 'MRKx', name: 'Merck', mint: 'XsnQnU7AdbRZYe2akqqpibDdXjkieGFfSkbkjX1Sd1X', provider: 'xStocks', sector: 'Health' },
  { symbol: 'ABTx', name: 'Abbott Labs', mint: 'XsHtf5RpxsQ7jeJ9ivNewouZKJHbPxhPoEy6yYvULr7', provider: 'xStocks', sector: 'Health' },
  { symbol: 'JNJx', name: 'Johnson & Johnson', mint: 'XsGVi5eo1Dh2zUpic4qACcjuWGjNv8GCt3dm5XcX6Dn', provider: 'xStocks', sector: 'Health' },
  { symbol: 'AZNx', name: 'AstraZeneca', mint: 'Xs3ZFkPYT2BN7qBMqf1j1bfTeTm1rFzEFSsQ1z3wAKU', provider: 'xStocks', sector: 'Health' },
  { symbol: 'LLYx', name: 'Eli Lilly', mint: 'Xsnuv4omNoHozR6EEW5mXkw8Nrny5rB3jVfLqi6gKMH', provider: 'xStocks', sector: 'Health', company: 'LLY' },
  { symbol: 'TMOx', name: 'Thermo Fisher', mint: 'Xs8drBWy3Sd5QY3aifG9kt9KFs2K3PGZmx7jWrsrk57', provider: 'xStocks', sector: 'Health' },

  // ETF
  { symbol: 'SPYx', name: 'S&P 500 ETF', mint: 'XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W', provider: 'xStocks', sector: 'ETF' },
  { symbol: 'QQQx', name: 'Nasdaq 100 ETF', mint: 'Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ', provider: 'xStocks', sector: 'ETF', company: 'QQQ' },
  { symbol: 'TQQQx', name: 'ProShares UltraPro QQQ', mint: 'XsjQP3iMAaQ3kQScQKthQpx9ALRbjKAjQtHg6TFomoc', provider: 'xStocks', sector: 'ETF' },

  // Commodity
  { symbol: 'GLDx', name: 'Gold ETF', mint: 'Xsv9hRk1z5ystj9MhnA7Lq4vjSsLwzL2nxrwmwtD3re', provider: 'xStocks', sector: 'Commodity' },

  // Energy
  { symbol: 'CVXx', name: 'Chevron', mint: 'XsNNMt7WTNA2sV3jrb1NNfNgapxRF5i4i6GcnTRRHts', provider: 'xStocks', sector: 'Energy', company: 'CVX' },
  { symbol: 'XOMx', name: 'ExxonMobil', mint: 'XsaHND8sHyfMfsWPj6kSdd5VwvCayZvjYgKmmcNL5qh', provider: 'xStocks', sector: 'Energy' },

  // Industrial
  { symbol: 'LINx', name: 'Linde', mint: 'XsSr8anD1hkvNMu8XQiVcmiaTP7XGvYu7Q58LdmtE8Z', provider: 'xStocks', sector: 'Industrial' },

  // Retail
  { symbol: 'GMEx', name: 'GameStop', mint: 'Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc', provider: 'xStocks', sector: 'Retail' },
  { symbol: 'TONXx', name: 'TON', mint: 'XscE4GUcsYhcyZu5ATiGUMmhxYa1D5fwbpJw4K6K4dp', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'PLTRx', name: 'Palantir', mint: 'XsoBhf2ufR8fTyNSjqfU71DYGaE6Z3SUGAidpzriAA4', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'STRCx', name: 'Strategy PP Variable', mint: 'Xs78JED6PFZxWc2wCEPspZW9kL3Se5J7L5TChKgsidH', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'NVOx', name: 'Novo Nordisk', mint: 'XsfAzPzYrYjd4Dpa9BU3cusBsvWfVB9gBcyGC87S57n', provider: 'xStocks', sector: 'Health' },
  { symbol: 'PFEx', name: 'Pfizer', mint: 'XsAtbqkAP1HJxy7hFDeq7ok6yM43DQ9mQ1Rh861X8rw', provider: 'xStocks', sector: 'Health' },
  { symbol: 'HDx', name: 'Home Depot', mint: 'XszjVtyhowGjSC5odCqBpW1CtXXwXjYokymrk7fGKD3', provider: 'xStocks', sector: 'Consumer' },
  { symbol: 'COPXx', name: 'Global X Copper Miners', mint: 'XsybfiKkD4UmjkAGT2uR8X2sq9AWFtvGJM2KTffoALZ', provider: 'xStocks', sector: 'Commodity' },
  { symbol: 'IJRx', name: 'S&P Small Cap', mint: 'XsyZcb97BzETAqi9BoP2C9D196MiMNBisGMVNje2Thz', provider: 'xStocks', sector: 'ETF' },
  { symbol: 'SLVx', name: 'iShares Silver Trust', mint: 'XsxAd6okt8y1RRK6gNg7iJaqiWNiq5Md5EDf3ZrF2dm', provider: 'xStocks', sector: 'Commodity' },
  { symbol: 'BACx', name: 'Bank of America', mint: 'XswsQk4duEQmCbGzfqUUWYmi7pV7xpJ9eEmLHXCaEQP', provider: 'xStocks', sector: 'Finance' },
  { symbol: 'ABBVx', name: 'AbbVie', mint: 'XswbinNKyPmzTa5CskMbCPvMW6G5CMnZXZEeQSSQoie', provider: 'xStocks', sector: 'Health' },
  { symbol: 'TMUSx', name: 'T-Mobile', mint: 'XswCi2U1G6Ppbw1QhG45yKb8UKuR1FKLJrquv2FZSD4', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'BTGOx', name: 'BitGo', mint: 'XsvHMmbDcd14DHHW16PkxPGW7ks77ehxUv1E9Zmxgj4', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'WULFx', name: 'TeraWulf', mint: 'XsuwUbQSzCJN2wZabD1Gxf1MER2Ypa7hMzVMYB2WawJ', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'PPLTx', name: 'abrdn Physical Platinum Shares', mint: 'Xst6eFD4YT6sz9RLMysN9SyvaZWtraSdVJQGu5ZkAme', provider: 'xStocks', sector: 'Commodity' },
  { symbol: 'VTIx', name: 'Vanguard Total Stock Market', mint: 'XsssYEQjzxBCFgvYFFNuhJFBeHNdLWYeUSP8F45cDr9', provider: 'xStocks', sector: 'ETF' },
  { symbol: 'RBLXx', name: 'Roblox', mint: 'Xss5RAku5EH6UViFdvW7ss9xQjwQLsrs2opPMhb3k43', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'BMNRx', name: 'Bitmine', mint: 'XsrBCwaH8c46xiqXBChzobgufRKxQxAWUWbndgBNzFn', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'TBLLx', name: 'TBLL', mint: 'XsqBC5tcVQLYt8wqGCHRnAUUecbRYXoJCReD6w7QEKp', provider: 'xStocks', sector: 'ETF' },
  { symbol: 'IBMx', name: 'IBM', mint: 'XspwhyYPdWVM8XBHZnpS9hgyag9MKjLRyE3tVfmCbSr', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'CLSKx', name: 'CleanSpark', mint: 'Xsn3H7ACEpSF2ULxeiD6kW4jRZXpurh8ZPttyfoS56W', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'PYPLx', name: 'PayPal', mint: 'XshWQWYVp5ff8CrAEsGmLVKD47nBWi3Ygn5v8wXK27G', provider: 'xStocks', sector: 'Finance' },
  { symbol: 'MARAx', name: 'MARA Holdings', mint: 'XsguBZPkM9BDmxspmWe29EmrYZBv21ENcC27Pqh7grB', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'SPCEx', name: 'Virgin Galactic', mint: 'Xsgrm4D6VBTfDx5bs7GNdjtmWDgZ8V79r3YpsYwf5py', provider: 'xStocks', sector: 'Aerospace' },
  { symbol: 'GSx', name: 'Goldman Sachs', mint: 'XsgaUyp4jd1fNBCxgtTKkW64xnnhQcvgaxzsbAq5ZD1', provider: 'xStocks', sector: 'Finance' },
  { symbol: 'DHRx', name: 'Danaher', mint: 'Xseo8tgCZfkHxWS9xbFYeKFyMSbWEvZGFV1Gh53GtCV', provider: 'xStocks', sector: 'Health' },
  { symbol: 'CRMx', name: 'Salesforce', mint: 'XsczbcQ3zfcgAEt9qHQES8pxKAVG5rujPSHQEXi4kaN', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'PMx', name: 'Philip Morris', mint: 'Xsba6tUnSjDae2VcopDB6FGGDaxRrewFCDa5hKn5vT3', provider: 'xStocks', sector: 'Consumer' },
  { symbol: 'IWMx', name: 'Russell 2000', mint: 'XsbELVbLGBkn7xfMfyYuUipKGt1iRUc2B7pYRvFTFu3', provider: 'xStocks', sector: 'ETF' },
  { symbol: 'TSMx', name: 'TSMC', mint: 'XsafvsGtzFqqHgTnA3aPC83EAMkacU5mcGtcSayhpVV', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'STRKx', name: 'Strategy PP Fixed', mint: 'XsaQGz41BEQkS9xAB44uvUtuXcdLJAXEU1dogEzWMZ8', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'WBDx', name: 'Warner Bros. Discovery', mint: 'XsZUSqxAXKJkEimvD4CoVvEb4WUC92TFgj5zRtBxFeL', provider: 'xStocks', sector: 'Media' },
  { symbol: 'AMDx', name: 'AMD', mint: 'XsXcJ6GZ9kVnjqGsjBnktRcuwMBmvKWh8S93RefZ1rF', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'SCHFx', name: 'Schwab International Equity', mint: 'XsWAnFM77x6YvpdaZoos79R12o4Yj4r7EVkaTWddzhU', provider: 'xStocks', sector: 'ETF' },
  { symbol: 'PALLx', name: 'abrdn Physical Palladium Shares', mint: 'XsTTtPA5V19YwHKDv4xeVXNM6kdsQNJvg3MyWkRUckt', provider: 'xStocks', sector: 'Commodity' },
  { symbol: 'HONx', name: 'Honeywell', mint: 'XsRbLZthfABAPAfumWNEJhPyiKDW6TvDVeAeW7oKqA2', provider: 'xStocks', sector: 'Industrial' },
  { symbol: 'ASTSx', name: 'AST SpaceMobile', mint: 'XsR4LAtaBgTKTRUhiijY1ba13nx4bepeEcag2Pr4dZ1', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'MUx', name: 'Micron Technology', mint: 'XsQLZycSZ7QnBBdBXQaTbQdiUcbRqjNJgyBGAMzhHav', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'PANWx', name: 'Palo Alto Networks', mint: 'XsQ6NfzzLH8nspjrB9X8R2K64Zz7Tnxqu12juDiMPMW', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'APPx', name: 'AppLovin', mint: 'XsPdAVBi8Zc1xvv53k4JcMrQaEDTgkGqKYeh7AYgPHV', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'BTBTx', name: 'Bit Digital', mint: 'XsPLBFy59Q3hY59KLAJur8QyvziMF4xUxGTxXqXE7cT', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'SLMTx', name: 'Brera', mint: 'XsPHkGBbztHCCe1RMhiAs7CxVqoghmyd6zDUfrbfVWG', provider: 'xStocks', sector: 'Other' },
  { symbol: 'PLx', name: 'Planet Labs', mint: 'XsMJtFbb8BwzQtck3oRXyAfs7SAPRuTXnSEDNd7BAVz', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'OKLOx', name: 'Oklo', mint: 'XsJb1p4Ks6VFggq68JyMz7S3kdRfkqh4wA6EMyxi4DD', provider: 'xStocks', sector: 'Energy' },
  { symbol: 'OPENx', name: 'Opendoor', mint: 'XsGtpmjhmC8kyjVSWL4VicGu36ceq9u55PTgF8bhGv6', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'HUTx', name: 'Hut 8', mint: 'XsG5QyZTQnVSpsXRpD92K5ZGoxXjsmfTyx7fW7r18DV', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'IEMGx', name: 'Core MSCI Emerging Markets', mint: 'XsFnZawJdLdXfBSEt5Vw29K5vdBiHotdPLjUPafpfHs', provider: 'xStocks', sector: 'ETF' },
  { symbol: 'SBETx', name: 'SharpLink Gaming', mint: 'XsEoih2x6nZuUjFwzGoba6MFmtzCkzW2c4YAm6baQbq', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'VTx', name: 'Vanguard Total World', mint: 'XsEdDDTcVGJU6nvdRdVnj53eKTrsCkvtrVfXGmUK68V', provider: 'xStocks', sector: 'ETF' },
  { symbol: 'MDTx', name: 'Medtronic', mint: 'XsDgw22qRLTv5Uwuzn6T63cW69exG41T6gwQhEK22u2', provider: 'xStocks', sector: 'Health' },
  { symbol: 'ADBEx', name: 'Adobe', mint: 'XsDZMGEU8zadWFCkTtPBoPWYcUX3JHVmghnwf2Mve2q', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'CORZx', name: 'Core Scientific', mint: 'XsBGEXxbBcuu8Nrokj14G8v4ezT3JYWWLneTzXK8t6Z', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'UBERx', name: 'Uber', mint: 'XsAsZLF4MmsvS1sDxRMrUz7REjHfwbC9UAMXSRBqgEB', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'KRAQx', name: 'KRAQ', mint: 'XsAiRejKuvLAdq9KtedrMSrabz7SWdzKoVK6Qgac1Ki', provider: 'xStocks', sector: 'Other' },
  { symbol: 'CRWDx', name: 'CrowdStrike', mint: 'Xs7xXqkcK7K8urEqGg52SECi79dRp2cEKKuYjUePYDw', provider: 'xStocks', sector: 'Tech' },
  { symbol: 'GLXYx', name: 'Galaxy Digital', mint: 'Xs3c2aZenyRQwXjki5MDxJEJ2km27ef2rWQMFWx7QKJ', provider: 'xStocks', sector: 'Crypto' },
  { symbol: 'RIOTx', name: 'Riot Platforms', mint: 'Xs31mE5EiqjSHEaiX9QDKCN6NvSGCqpJ6f1FNq2wri5', provider: 'xStocks', sector: 'Crypto' },
];

// ─── PreStocks (6 tokens) ──────────────────────────────────────────────────────

export const PRESTOCKS: StockToken[] = [
  { symbol: 'OPENAI', name: 'OpenAI', mint: 'PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF', provider: 'PreStocks', sector: 'AI' },
  { symbol: 'ANTHROPIC', name: 'Anthropic', mint: 'Pren1FvFX6J3E4kXhJuCiAD5aDmGEb7qJRncwA8Lkhw', provider: 'PreStocks', sector: 'AI' },
  { symbol: 'SPACEX', name: 'SpaceX', mint: 'PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh', provider: 'PreStocks', sector: 'Aerospace' },
  { symbol: 'ANDURIL', name: 'Anduril', mint: 'PresTj4Yc2bAR197Er7wz4UUKSfqt6FryBEdAriBoQB', provider: 'PreStocks', sector: 'Defense' },
  { symbol: 'POLYMARKET', name: 'Polymarket', mint: 'Pre8AREmFPtoJFT8mQSXQLh56cwJmM7CFDRuoGBZiUP', provider: 'PreStocks', sector: 'Prediction' },
  { symbol: 'KALSHI', name: 'Kalshi', mint: 'PreLWGkkeqG1s4HEfFZSy9moCrJ7btsHuUtfcCeoRua', provider: 'PreStocks', sector: 'Prediction' },
];

// ─── Sunrise (Backpack Securities) ─────────────────────────────────────────────
// Tokenized US equities issued by Backpack Securities via Sunrise protocol.
// Full list auto-discovered from Jupiter datapi; this static set is offline fallback.

export const BACKPACK_TOKENS: StockToken[] = [
  { symbol: 'MU', name: 'Micron Technology', mint: 'MUxEsUKSMACyw5fZf68wxf5FLnZVhtU9CwH8uNNGay1', provider: 'Sunrise', sector: 'Tech' },
  { symbol: 'SPCX', name: 'SpaceX', mint: 'SPCXxcqXj6e5dJDVNovHN8744zkbhM2bYudU45BimGb', provider: 'Sunrise', sector: 'Aerospace' },
  { symbol: 'SNDK', name: 'Sandisk', mint: 'SNDKbwMUQvZhnLnxLduradgLHG5KrPuKwpnrkkGRhfH', provider: 'Sunrise', sector: 'Tech' },
  { symbol: 'DRAM', name: 'Roundhill Memory ETF', mint: 'DRAMjSWR7HRfJKjRkvQWYL2bcaejaVhuxEcjf4pAY4Cw', provider: 'Sunrise', sector: 'ETF' },
];

// ─── Ondo (263 tokens) ─────────────────────────────────────────────────────────

export const ONDO_TOKENS: StockToken[] = [
  { symbol: 'SLVon', name: "iShares Silver Trust", mint: 'iy11ytbSGcUnrjE6Lfv78TFqxKyUESfku1FugS9ondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'CRCLon', name: "Circle Internet Group", mint: '6xHEyem9hmkGtVq6XGCiQUGpPsHBaoYuYdFNZa5ondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'Von', name: "Visa", mint: 'kxEW4oJL75K37VeXaZF1ynbHQATQwhECQKN1374ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'TLTon', name: "iShares 20+ Year Treasury Bond ETF", mint: 'KaSLSWByKy6b9FrCYXPEJoHmLpuFZtTCJk1F1Z9ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'CVXon', name: "Chevron", mint: '7tgKziACteG26VjV5xKufojKxwTgCFyTwmWUmz5ondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'PDDon', name: "PDD Holdings", mint: 'PnjETBCLC318DRejo9cMQKAmET9PvW8AEFGWMNtondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'QQQon', name: "Invesco QQQ", mint: 'HrYNm6jTQ71LoFphjVKBTdAE4uja7WsmLG8VxB8ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'COPXon', name: "Global X Copper Miners ETF", mint: 'X7j77hTmjZJbepkXXBcsEapM8qNgdfihkFj6CZ5ondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'MSFTon', name: "Microsoft", mint: 'FRmH6iRkMr33DLG6zVLR7EM4LojBFAuq6NtFzG6ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'NFLXon', name: "Netflix", mint: 'g4KnPrxPLeeKkwvDmZFMtYQPM64eHeShbD55vK6ondo', provider: 'Ondo', sector: 'Media' },
  { symbol: 'MCDon', name: "McDonald's", mint: 'EUbJjmDt8JA222M91bVLZs211siZ2jzbFArH9N3ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'PLTRon', name: "Palantir Technologies", mint: 'HfsnTS5qtdStwec9DfBrunRqnAMYMMz1kjv9Hu9ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'IBMon', name: "IBM", mint: 'C8bZkgSxXkyT1RgxByp2teJ24hgimPLoyEYoNa9ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'MUon', name: "Micron Technology", mint: 'Fz9edBpaURPPzpKVRR1A8PENYDEgHqwx5D5th28ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'CRMon', name: "Salesforce", mint: '7D7ukbcnUNYt7Et5vtsDZhAy28MKu9pkHka1Hp9ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'IEFAon', name: "iShares Core MSCI EAFE ETF", mint: 'C9J9vZ8N79GzzxFoRkPWCkGtMKU8akg4FhUk4r9ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'SPGIon', name: "S&P Global", mint: 'JrTYw7A9jihX5TwpRStYviEbsYf2X2VJpZ13719ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'ORCLon', name: "Oracle", mint: 'GmDADFpfwjfzZq9MfCafMDTS69MgVjtzD7Fd9a4ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'JDon', name: "JD.com", mint: 'E1aUS5nyv7kaBzdQzPVJW5zfaMgoUJpKYzdnFS2ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'PYPLon', name: "PayPal", mint: 'hM7B3UQTTR81mS27SxDDPzBbjejmo8fnpFjzgv9ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'RGTIon', name: "Rigetti Computing", mint: 'dwEPNKQab3iwRmjGvZPXhAmws1W5NsQGwuXwi8oondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'NVDAon', name: "NVIDIA", mint: 'gEGtLTPNQ7jcg25zTetkbmF7teoDLcrfTnQfmn2ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'QBTSon', name: "D-Wave Quantum", mint: 'hqJXutLF6f7DxStrWCrnZDfXzbNTZmvi3KheVi6ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'BABAon', name: "Alibaba", mint: '1zvb9ELBFShBCWKEk5jRTJAaPAwtVt7quEXx1X4ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'NVOon', name: "Novo Nordisk", mint: 'GeV7S8vjP8qdYZpdGv2Xi6e7MUMCk8NAAp2z7g5ondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'IWMon', name: "iShares Russell 2000 ETF", mint: 'dvj2kKFSyjpnyYSYppgFdAEVfgjMEoQGi9VaV23ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'ADBEon', name: "Adobe", mint: '12Rh6JhfW4X5fKP16bbUdb4pcVCKDHFB48x8GG33ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'TSMon', name: "TSMC", mint: 'keybg184d4vyXeQdFqs4o99YsMg7xBthxTJ6Ky3ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'AVGOon', name: "Broadcom", mint: '1FWZtdWN7y38BSXGzbs8D6Shk88oL9atDNgbVz9ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'WMTon', name: "Walmart", mint: 'LZddqAqKqJW9oMZSjTxCUmbmzBRQtv9gMkD9hZ3ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'AAPLon', name: "Apple", mint: '123mYEnRLM2LLYsJW3K6oyYh8uP1fngj732iG638ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'GOOGLon', name: "Alphabet Class A", mint: 'bbahNA5vT9WJeYft8tALrH1LXWffjwqVoUbqYa1ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'AMDon', name: "AMD", mint: '14diAn5z8kjrKwSC8WLqvBqqe5YmihJhjxRxd8Z6ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'PFEon', name: "Pfizer", mint: 'Gwh9fPsX1qWATXy63vNaJnAFfwebWQtZaVmPko6ondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'IWNon', name: "iShares Russell 2000 Value ETF", mint: 'DX7g7WNjDpVzNK9CG81v7wb6ZbiNzYfkdzH2Xs5ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'AGGon', name: "iShares Core US Aggregate Bond ETF", mint: '13qTjKx53y6LKGGStiKeieGbnVx3fx1bbwopKFb3ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'IJHon', name: "iShares Core S&P MidCap ETF", mint: 'cfPLN9WXD2BTkbZhRZMVXPmVSiRo44hJWRtnaC8ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'SBUXon', name: "Starbucks", mint: 'iPFqjcZQTNMNXA4kbShbMhfAVD8yr8Uq9UtXMV6ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'KOon', name: "Coca-Cola", mint: 'e6G4pfFcrdKxJuZ4YXixRFfMbpMvgXG2Mjcus71ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'EEMon', name: "iShares MSCI Emerging Markets ETF", mint: '916SDKz7y5ZcEZC9CtnQ5Djs1Y8Yv3UAPb6bak8ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'LMTon', name: "Lockheed Martin", mint: 'EoReHwUnGGekbXFHLj5rbCVKiwWqu32GrETMfw4ondo', provider: 'Ondo', sector: 'Defense' },
  { symbol: 'IVVon', name: "iShares Core S&P 500 ETF", mint: 'CqW2pd6dCPG9xKZfAsTovzDsMmAGKJSDBNcwM96ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'PGon', name: "Procter & Gamble", mint: 'GZ8v4NdSG7CTRZqHMgNsTPRULeVi8CpdWd9wZY8ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'JPMon', name: "JPMorgan Chase", mint: 'E5Gczsavxcomqf6Cw1sGCKLabL1xYD2FzKxVoB4ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'EFAon', name: "iShares MSCI EAFE ETF", mint: 'AbvryMGnaba9oADMZk8Vp2Av6MtczsncGyfWaC4ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'LLYon', name: "Eli Lilly", mint: 'eGGxZwNSfuNKRqQLKaz2hc4QkA2mau7skyxPdj7ondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'INTCon', name: "Intel", mint: 'cJpUMp5R7rZ6fGeLHbHhrRuJzK9mkyKDjZqNpT3ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'IAUon', name: "iShares Gold Trust", mint: 'M77ZvkZ8zW5udRbuJCbuwSwavRa7bGAZYMTwru8ondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'PEPon', name: "PepsiCo", mint: 'gud6b3fYekjhMG5F818BALwbg2vt4JKoow59Md9ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'IEMGon', name: "iShares Core MSCI Emerging Markets ETF", mint: 'cdVNL7wK8mf1UCDqM6zdrziRv4hmvqWhXeTcck2ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'TMon', name: "Toyota", mint: 'kbmF7ERJWMaaDswMprrH9gHSLya5D2RMBNgKqg3ondo', provider: 'Ondo', sector: 'Auto' },
  { symbol: 'BLKon', name: "BlackRock", mint: '5H1VpMzRuoNtRbPTRCz35ETtEUtnkt8hJuQb9v7ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'METAon', name: "Meta Platforms", mint: 'fDxs5y12E7x7jBwCKBXGqt71uJmCWsAQ3Srkte6ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'AMZNon', name: "Amazon", mint: '14Tqdo8V1FhzKsE3W2pFsZCzYPQxxupXRcqw9jv6ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'BMNRon', name: "BitMine Immersion", mint: 'MYXqkDYbzr7vjXAz2BapR4AiYRXzoikGirrLoRzondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'IWFon', name: "iShares Russell 1000 Growth ETF", mint: 'dSHPFuMMjZqt7xDYGWrexXTSkdEZAiZngqymQF2ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'ASMLon', name: "ASML Holding NV", mint: '1eLZPRsn8bAKmoxsqDMH9Q2m2k7GMNp6RLSQGm8ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'MSTRon', name: "MicroStrategy", mint: 'FSz4ouiqXpHuGPcpacZfTzbMjScoj5FfzHkiyu2ondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'SPYon', name: "SPDR S&P 500 ETF", mint: 'k18WJUULWheRkSpSquYGdNNmtuE2Vbw1hpuUi92ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'TSLAon', name: "Tesla", mint: 'KeGv7bsfR4MheC1CkmnAVceoApjrkvBhHYjWb67ondo', provider: 'Ondo', sector: 'EV' },
  { symbol: 'TIPon', name: "iShares TIPS Bond ETF", mint: 'k6BPp2Xmf2TYgrZiUyWfUoZBKeqaDbvPoAVgSx2ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'ITOTon', name: "iShares Core S&P Total US Stock Market ETF", mint: 'CPWkMURVvcnX8hGjqCTb8i5LkzV3VSvyk7SeJi8ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'USOon', name: "United States Oil Fund", mint: 'rpydAzWdCy85HEmoQkH5PVxYtDYQWjmLxgHHadxondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'REMXon', name: "VanEck Rare Earth ETF", mint: 'tiitb2Z1HtpB2DpVr6V7tdCFS3jmTinLeuGj9EVondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'SOFIon', name: "SoFi Technologies", mint: 'mqL8yXQpeSvc7NgrAtLLPtRvUiWyLoG5RWLv16iondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'DGRWon', name: "WisdomTree US Quality Dividend Growth", mint: 'gnoSQSNTNZHViqVfxCcPDVxcRA29mrJL7C6JqYLondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'SCHWon', name: "Charles Schwab", mint: 'cnc6M1zXLdrGR5LAQVcaJDfgezMiVWNtGQsVy1Kondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'GRNDon', name: "Grindr", mint: 'Gc1aT3ay7FXL3qdAW7cNSXYPDsGavy7qiACuxwxondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'VTIon', name: "Vanguard Total Stock Market ETF", mint: 'jCCU4GwukjNxAXJowG2S4KCrr5g6YyUB61WHYvGondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'IRENon', name: "IREN", mint: '13QHuepdhtJ3urNsV9i1hdL8nQoca2G7ZaLzb5FYondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'QCOMon', name: "Qualcomm", mint: 'hrmX7MV5hifoaBVjnrdpz698yABxrbBNAcWtWo9ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'TQQQon', name: "ProShares UltraPro QQQ", mint: '14W1itEkV7k1W819mLSknFTaMmkCtPokbF2tRkPUondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'COINon', name: "Coinbase", mint: '5u6KDiNJXxX4rGMfYT4BApZQC5CuDNrG6MHkwp1ondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'CSCOon', name: "Cisco Systems", mint: '7DWcZE1uVc8m2mf9pV8KNov28ET7HsvHkhrhgr9ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'DISon', name: "Disney", mint: 'mJf1xT3suXtkXBCfZcE9oUUuyxkvSgqYBWiX7v1ondo', provider: 'Ondo', sector: 'Media' },
  { symbol: 'MRNAon', name: "Moderna", mint: '14VP7DvCAdBCc5XGNZkPt6zhtPzJrWWS64Koxtxyondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'HYGon', name: "iBoxx High Yield Corporate Bond ETF", mint: 'c5ug15fwZRfQhhVa6LHscFY33ebVDHcVCezYpj7ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'NIOon', name: "NIO", mint: 'yQ37dFiGAbzrb2FRAEhGNzRy5zFfoYGWYhAepFEondo', provider: 'Ondo', sector: 'EV' },
  { symbol: 'LRCXon', name: "Lam Research", mint: 'wFJoeEYpKg9oRhyJy6BWTT3J95gmXBLvoeikDQNondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'SOUNon', name: "SoundHound AI", mint: 'vE2qArmjto6VfeMngyGAnzp2ipLYeXsxiARDnnXondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'LIon', name: "Li Auto", mint: 'v12TwfofSbvVqQ5N5KGG4d3J8rtEi4BjGfn2apyondo', provider: 'Ondo', sector: 'EV' },
  { symbol: 'CLOIon', name: "VanEck CLO ETF", mint: 'ucQ3VfWAx9pkCN4Kg84zE56FtB4FJN2kQH4ArYYondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'DBCon', name: "Invesco DB Commodity Index", mint: 'td1aY5AvYQuwGD75qNq9aPipMexraN9mQXJwqifondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'NEEon', name: "NextEra Energy", mint: 't7eN6cGwRMFaZvsNW2SmVwkedmHtDdrxA4ycNE5ondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'CLOAon', name: "iShares AAA CLO Active ETF", mint: 't71FyTYHVkPAb5g48adDHmkVxXYbUuP2eq6jDZLondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'PINSon', name: "Pinterest", mint: 'sxyg1VTSzy5zYANUK7hntNtmFAWoXGJq95AcHuVondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'PSQon', name: "ProShares Short QQQ", mint: 'qKtU9A7ij34XmtxaSzYfxCpkgAZzzFsqnUb2kW2ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'XOMon', name: "Exxon Mobil", mint: 'qCYD74QnXzd9pzv6pGHQKJVwoibL6sNcPQDnpDiondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'TMUSon', name: "T-Mobile US", mint: 'pDY4GPJfZcNETPG7myXeafQfgJqqVkn81bMYDyfondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'OPENon', name: "Opendoor Technologies", mint: 'ou1uE526v7zmUYP2qCb2LJgfXAyWAtWS9SETtr8ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'USFRon', name: "WisdomTree Floating Rate Treasury", mint: 'o6U1Sm6Vd7EofMyCrL28mrp2QLzgYGgjveHiEQ5ondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'BINCon', name: "iShares Flexible Income Active ETF", mint: 'mhZ69E1vDnAsQJXAwarLYSX5tmgeMajXBJ2rXAcondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'GRABon', name: "Grab Holdings", mint: 'm9GcsVgdjaL3KsdtSFHimnhtsUMpTHkjtwEG4Tzondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'OKLOon', name: "Oklo", mint: 'm6oDLvJT7rY7M1TxuLWP3pWmAPg2cCWDQR1NKiEondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'UNHon', name: "UnitedHealth", mint: 'kPBGL8vAwKN3UGmr9cjkM2dU79SC3nzTC9yu7F8ondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'SPOTon', name: "Spotify", mint: 'jzCvs2Pk8tDcfsFRqnEMjurgaQW4iQfEkandUR8ondo', provider: 'Ondo', sector: 'Media' },
  { symbol: 'SMCIon', name: "Super Micro Computer", mint: 'jLca79XzcewRuBZyaJxVxuKpUHcEix1X4CP1RP9ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'SHOPon', name: "Shopify", mint: 'ivdDracs2s7jCP698dJXKSEQdVrNj9hasJL1Uq1ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'FTGCon', name: "First Trust Global Tactical Commodity", mint: 'ivBnfPTyuHDNWmMSnbavckhJK6SHZW8h77nZKsEondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'VZon', name: "Verizon", mint: 'igu1coP6n3GPaWmbd8J9Z7UAyLpV254uQFFNfydondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'SBETon', name: "SharpLink Gaming", mint: 'iLDu2jjp2i3Uqc2Vm7K7GLiUj3hR4Un49MtD7c4ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'RIOTon', name: "Riot Platforms", mint: 'i6f3DvZBuLpnGSqS8x6WPeStJ7jNe5KewD6afD5ondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'GLDon', name: "SPDR Gold Shares", mint: 'hWfiw4mcxT8rnNFkk6fsCQSxoxgZ9yVhB6tyeVcondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'VSTon', name: "Vistra", mint: 'h6MW8GFpfzxFa1JNn6hZNnBF3t4fj9SHAXKy6LXondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'OPRAon', name: "Opera", mint: 'gbHFTMkuMQUy5xrgoCBdaQ2XYvNyjWAYcnRPh9Condo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'NKEon', name: "Nike", mint: 'g646pcdG2Rt5DH9WZzL7VVnVDWCCMTTrnktwE74ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'WULFon', name: "Terawulf", mint: 'exYfSJt6Fgfhfnp3bAD4roYy97hLF9npjYaLyEXondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'LOWon', name: "Lowe's", mint: 'edLdFJVVR532qhcrNTJjLAmhmyV7NsctbWVokMBondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'BZon', name: "Kanzhun", mint: 'doPqjCxi6UkANkvMz5fSuYGEo5PGppVpTZMeB5vondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'CRWDon', name: "CrowdStrike", mint: 'cdKfoNjbXgnSuxvoajhtH3uixfZhq1YXhQsS1Rwondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'BTGon', name: "B2Gold", mint: 'cBnVXDyZgaaLZM18wAmqsUKnRUFAEJWbq6VuUoaondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'MRKon', name: "Merck", mint: 'bn1fb8dwzafGePqNPrM8m8cbAKQiFqeEPuZkPySondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'HIMSon', name: "Hims & Hers Health", mint: 'bdh3njeo19d2TBLAKTGvCWdSoArfVw8uZBAJHY4ondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'GMEon', name: "GameStop", mint: 'aznKt8v32CwYMEcTcB4bGTv8DXWStCpHrcCtyy7ondo', provider: 'Ondo', sector: 'Retail' },
  { symbol: 'EQIXon', name: "Equinix", mint: 'aheEdmuryJU8ymy8LjYheZH5i2BW1UMsfuWQKD2ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'GEon', name: "General Electric", mint: 'aTBfDuLRqYHBiG82bHA7DzwjSDTFre2dRtGH3S5ondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'FIGon', name: "Figma", mint: 'aLDdFsr3VTUQaHFK6yNvQxztvxQ8nxW4AMuSGC7ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'SOon', name: "Southern Company", mint: 'aKzjn2ZdWySSGPSSDTY2HUpcSCmemSahTXihrpyondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'SNAPon', name: "Snap", mint: 'a2cXfonVgQ6cKB4Lm8YZsPry39VZSA562bwmRSiondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'FIGRon', name: "Figure Technology Solutions", mint: 'ZmHxc6Gt27RJKxD2ay6UL4n9yQ7mKAq4XZQUeVhondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'NTESon', name: "NetEase", mint: 'YeK2TdPtGLAme3Phg4pb1GBN2YxKgX5UNVyD4asondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'BBAIon', name: "BigBear.ai Holdings", mint: 'YXE7mph6XhsgnyezkMEcTuohSuWhbLWfwx2Hh6mondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'MPon', name: "MP Materials", mint: 'XwFm5GiKPVTvPiEbQpdc6vJbFEpsUXRMf6TcSxnondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'COPon', name: "ConocoPhillips", mint: 'X68p9qTpEMkR1TLpXUP2ZJo8PG4Qge2Y2ZLdjA2ondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'BACon', name: "Bank of America", mint: 'Wk8gC6iTNp8dqd4ghkJ3h1giiUnyhykwHh7tYWjondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'CIFRon', name: "Cipher Mining", mint: 'WNZBSkNBNP3Ct1pcFn6Fu4sZQFhnu48EsM9voCEondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'Ton', name: "AT&T", mint: 'WKMZummev5UcXz5nNKQZvTD6QjNSM2X58uwmDReondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'NIKLon', name: "Sprott Nickel Miners ETF", mint: 'V8LRV7kWjrx6Prke9oHEHNUiR122BVtyuPciTCTondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'PCGon', name: "PG&E", mint: 'UP5s1srLaHDc4SwJqLPa3A48x5R7ofN3hZWxWEZondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'PLUGon', name: "Plug Power", mint: 'TnfswqdE1jAJ8sfnf5J7kSVLEH1cfpAYZ8MWmKfondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'OSCRon', name: "Oscar Health", mint: 'ThwGDsXZ6iKubWuEQjmDxGwF3bUERDGbBXvcbjFondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'TMOon', name: "Thermo Fisher Scientific", mint: 'T699bgtXQw4CJ59rQ4VzLsupVQUzoL5RmuhHnKrondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'AMGNon', name: "Amgen", mint: 'SS6AEWhzRrxhL2cXzKKjhFt3rCzmHHGKmFyugDTondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'TLNon', name: "Talen Energy", mint: 'RTb54gpqAx6RpLAHRGnqQ3ciQ845CHqhg21ZzEJondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'MTZon', name: "MasTec", mint: 'R3ywbVQ5t8LNmjQsn2Ngv43dSqyZscQwNag9G3Eondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'COFon', name: "Capital One", mint: 'R2uDbMtmHq5xSS5SserrovdRKdpiqnVBCd2AHLhondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'Con', name: "Citigroup", mint: 'PjtfUiw6Hwd8PZ94EcUw8mBSYxp7SjjzSLeNTDKondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'PALLon', name: "abrdn Physical Palladium ETF", mint: 'P7hTXnKk2d2DyqWnefp5BSroE1qjjKpKxg9SxQqondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'GEMIon', name: "Gemini Space Station", mint: 'NrTdGMA3ujUvWXkwXyZKnhoByb32KTjRh5Vo47yondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'CPNGon', name: "Coupang", mint: 'NKyzy31w2J7odLb2CW3Ft4fpKXkW3LBt1pvpkVLondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'HDon', name: "Home Depot", mint: 'MtEXKVN3Pcggy8MPA3eJr15H6SK3RXheScqj9qtondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'VRTon', name: "Vertiv", mint: 'MkN2TZSYTFBdMRLf9EVcfhstTwnazH8knd9hpepondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'ABBVon', name: "AbbVie", mint: 'MFerpBVGKZh2jXN7cbJdXRXQTp6j6pbSnSZrfWrondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'PANWon', name: "Palo Alto Networks", mint: 'M7hVQomhw4Q2D2op3HvBrZjHu9SryjNvD5haEZ1ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'PDBCon', name: "Invesco Optimum Yield Diversified Commodity", mint: 'M6agiXbNgy8Xon9ngiW4ZDPbMFcNCTMkMMkshZyondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'ADIon', name: "Analog Devices", mint: 'LmTMwmZLNZszn3qpjmnbhfP12U4qWDivaEBwSBSondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'WFCon', name: "Wells Fargo", mint: 'L6ZE5qCpVVSqLePz64CrwkgyWoPF9M7tB8BeFH4ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'VTVon', name: "Vanguard Value ETF", mint: 'KuiYLPVq65qixD9TgvxBC576C4gG6vVTCdbh2zFondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'ACHRon', name: "Archer Aviation", mint: 'KcCVQxG9LhFYP5o9DWFKTFgFShPPQkDEemVbiFyondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'JAAAon', name: "Janus Henderson AAA CLO ETF", mint: 'KZtqx9BJbpcGY7vdzhqPXM3ECKChxE5YhXaDiwRondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'JNJon', name: "Johnson & Johnson", mint: 'KUXt7LzHWSQXp5eyqMZRxWjAP6yM8BUh4LRHwiwondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'UBERon', name: "Uber", mint: 'KJNeFW3kk3ycPjXpC6cbuyckjeYHacc2ekhtAi5ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'SNOWon', name: "Snowflake", mint: 'JmFLCBwoNvcXy6B2VqABg6m784ubkXpaEx3p7S5ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'SGOVon', name: "iShares 0-3 Month Treasury Bond ETF", mint: 'HjrN6ChZK2QRL6hMXayjGPLFvxhgjwKEy135VRjondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'RDDTon', name: "Reddit", mint: 'HXFrTf9v9NdjGUTnx4sojR3Cf92hoBsQFUxKTN7ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'PBRon', name: "Petrobras", mint: 'GRciFCqJ5y2hbiD6U5mGkohY65BZTXGuGUrCqf7ondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'NOWon', name: "ServiceNow", mint: 'G7pTVoSECz5RQWubEnTP7AC83KHUsSyoiqYR1R2ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'MRVLon', name: "Marvell Technology", mint: 'FovBwhoV5KQjZCdhoM6jgXYwXLX3F8vgAfvmLH7ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'CVNAon', name: "Carvana", mint: 'FGmUDXqA3AbWfo5b3NUcsvwoUFCF4tr9ea6uercondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'MAon', name: "Mastercard", mint: 'EsVHcyRxXFJCLMiuYLWhoDygrNe1BJGpYeZ17X7ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'LINon', name: "Linde plc", mint: 'Edik9MoFp8LAXS9HNu2gRFyihwYqDqv4ZmNmVT9ondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'MELIon', name: "MercadoLibre", mint: 'EWwdgGshGngcMpDV34pWZRSu5bkAuiKuKTTHKQ8ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'MARAon', name: "MARA Holdings", mint: 'ETCJUmuhs5aY62xgEVWCZ5JR8KPdeXUaJz3LuC5ondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'SQQQon', name: "ProShares UltraPro Short QQQ", mint: 'D1tu7Fnm3cCpKyyPXrqm5GXShPqMj7a2SEjjq9fondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'DEon', name: "Deere", mint: 'CqQyAZjB9LGFTG95eiadGTkfhd9QA12ProeKsQmondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'ANETon', name: "Arista Networks", mint: 'Cq6QtvHpXbJWtFaiMhUDtHy8YVZ95gcD1oZ1cohondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'INTUon', name: "Intuit", mint: 'CozoH5HBTyyeYSQxHcWpGzd4Sq5XBaKzBzvTtN3ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'AMCon', name: "AMC Entertainment", mint: 'C9xNaNujcF1a5fidWAAFReFYqhLRVbyk4yPyGqzondo', provider: 'Ondo', sector: 'Media' },
  { symbol: 'GSon', name: "Goldman Sachs", mint: 'BchJRy2snmhJZf3rQ9LJ3ePs2BGfYgfvQNo31d2ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'XYZon', name: "Block", mint: 'BWxe2FVciUbwrCUZQPUKiREBh5LmVa5AiUqNLAkondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'HOODon', name: "Robinhood Markets", mint: 'BVdXGvmgi6A9oAiwWvBvP76fyTqcCNRJMM7zMN6ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'FUTUon', name: "Futu Holdings", mint: 'Ao5rKFRQ54W3DKSAtqfhBRPNHewwWRLNLao2JL9ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'RIVNon', name: "Rivian Automotive", mint: 'AXRsYFt7TXNQ3DcY6BkvRgPV6VsYMURyDtaeudjondo', provider: 'Ondo', sector: 'EV' },
  { symbol: 'CATon', name: "Caterpillar", mint: 'AErxJJxGbc9cZzZoZepN62BNfg5RXns8tmEc3Zpondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'BLSHon', name: "Bullish", mint: 'A9PFmw9Hu8zzxDUoU351pio1E1XWBWBfWnjT9qoondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'AALon', name: "American Airlines Group", mint: '9wYZetvT8J2ptfsRca5gzLBGvcUug38mp9yT3xaondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'TCOMon', name: "Trip.com Group", mint: '9PMjLqd8zPdKkJUXarnit5t7tPL3cCscwHzy7ATondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'DASHon', name: "DoorDash", mint: '83P1gCFBZfGRCwJuBt9juxJKEsZwejJoG66eTZ6ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'TXNon', name: "Texas Instruments", mint: '81xLFvCzFaUM3KDxSHC75pXu3RPCeSeCbmGBY8aondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'ONDSon', name: "Ondas Holdings", mint: '7qy1j4Mechfyr6uAST3djH4vk4kiEYC2cjEytXdondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'AMATon', name: "Applied Materials", mint: '7eRX747PSbVtGVx3qD5UFdkNM2BfTy86ikUiCMhondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'CEGon', name: "Constellation Energy", mint: '7NWHifsBnn9DimUeNnsHdEXkTZhXmJTiXxcCngBondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'COSTon', name: "Costco", mint: '6btaz134wjHkR8sqhAYrtSM6tavftfxnRvnyMd8ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'CMGon', name: "Chipotle", mint: '5owVsVFSHACQuippFYdLp3qWRobp2EGcwxMmsr6ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'Fon', name: "Ford Motor", mint: '5hT2o25X9tGXipwhLckaUdgnxrZ6Y8eiUwdhpLeondo', provider: 'Ondo', sector: 'Auto' },
  { symbol: 'BIDUon', name: "Baidu", mint: '54CoRF2FYMZNJg9tS36xq5BUcLZ7rju1r59jGc2ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'BAon', name: "Boeing", mint: '1YVZ4LGpq8CAhpdpm3mgy7GgPb83gJczCpxLUQ3ondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'AXPon', name: "American Express", mint: '1WxT6NdK7uqpfXuKpALxL2n3f7Rq61XXeHA8UM4ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'ISRGon', name: "Intuitive Surgical", mint: '1MGRpPrkhEsCm2GCWD3rsvEU77xTTLAzfKXeFgFondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'OXYon', name: "Occidental Petroleum", mint: '1GNFMryQ6c9ZpMhgNimmsbtgYM21qnBJgRAFoNiondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'ARMon', name: "Arm Holdings plc", mint: '15SsCZqCsM9fZGhTmP4rdJTPT9WGZKazDSsgeQ8ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'BILIon', name: "Bilibili", mint: '14kLsQVmc64qZexYuR4XGop9y8BeMkd77pJUm1Rhondo', provider: 'Ondo', sector: 'Media' },
  { symbol: 'APPon', name: "AppLovin", mint: '14Z8rQQe2Aza33YgEUmj3g3QGNz8DXLiFPuCnsD1ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'APOon', name: "Apollo Global Management", mint: '14VXAhoa1R74vi1ZuiQyGLJrnDMfoFBPJSCpGVz3ondo', provider: 'Ondo', sector: 'Finance' },
  { symbol: 'KLACon', name: "KLA", mint: '149o8ppQf9SzKCKXZ4v3dzHkwumvtQSRzSEkr29uondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'ONon', name: "ON Semiconductor", mint: '13qtwy5fZi9Przz14pzo9xqFSr8QHmLyUpUCvP1xondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'ACNon', name: "Accenture", mint: '12LxMMJYVSf4LoeqjFE47BQQNRciaH9E3nbDfjH4ondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'DNNon', name: "Denison Mines", mint: '12J2LD3tuLfdiVKnWZMHRMrbnXDY9rM4yqVLUa5yondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'RTXon', name: "RTX", mint: '12BvLZtzjdssAycxPeBQUjukhmgQpULAvy6SroYdondo', provider: 'Ondo', sector: 'Defense' },
  { symbol: 'ABTon', name: "Abbott", mint: '129gRoHKhVg7CvPMrqVsEB4uYZo6zV4yDZX6NBg9ondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'ABNBon', name: "Airbnb", mint: '128qNYovdGv2YqayErcJgU7gDwbNVX1VuoxbtWz8ondo', provider: 'Ondo', sector: 'Consumer' },
  { symbol: 'RKLBon', name: "Rocket Lab", mint: 'E9VQY3VnrpVSekFByzRmfeK1kxgM3UiKCoVVbdUondo', provider: 'Ondo', sector: 'Aerospace' },
  { symbol: 'SCCOon', name: "Southern Copper", mint: 'EANjzFjj3nPXHdzN5CE3Z8LLVn69Ce77FE8X4cvondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'GEVon', name: "GE Vernova", mint: 'CgZSv89BL58ybWfWobANKEU8nV9jYfFw23G2DZEondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'ITAon', name: "iShares U.S. Aerospace & Defense", mint: 'DDcAL93Urf7KrPntvKULnZoFs4Wdee1LkkJqLpjondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'CRWVon', name: "CrowdStrike", mint: 'BfPGpgNyxe6rjAru1EJarjSBAcCABuMF5L32v7nondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'NOCon', name: "Northrop Grumman", mint: 'Dm6FpQ76SsbVmAZ4NvD2mjZP7cxbw1CASr4WwCiondo', provider: 'Ondo', sector: 'Defense' },
  { symbol: 'VRTXon', name: "Vertex Pharmaceuticals", mint: 'FL7QzUq58pvkDxkftJm7RqRWgqYEFZwXuvAMsUnondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'REGNon', name: "Regeneron", mint: 'E86mX2yb3HLbJM6gRtZQ6dCYmLh6MSDZadu9SCPondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'IONQon', name: "IonQ", mint: 'DDZQijTbaSd3Kas1r1bgCnHPayk8vTP8SfZWp5Tondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'ASTSon', name: "AST SpaceMobile", mint: 'B6ry9goGNvVbhq7gWHzs3p6emJ1gLaMhu4By9TTondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'UNPon', name: "Union Pacific", mint: 'EvsME8gdnEwPLbTnhrGVDwrY35zBuB8hEGCq59Hondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'ETNon', name: "Eaton", mint: 'BpYiU1dBXU1fdB64jbR93wHEw3Y47QeRLZvUyLQondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'STXon', name: "Stacks", mint: 'EXtprP1wzrNo2bByrU9JyzqEg2hQMSCVJakeHHYondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'BTGOon', name: "BitGo Holdings", mint: 'bgJWGuQxyoyFeXwzYZKBmoujVdatGFYPNFnv1a6ondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'ETHAon', name: "iShares Ethereum Trust", mint: 'LitNUakTges74cjDJm6HHfFNKGPdySkp3MWSYzYondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'WMon', name: "Waste Management", mint: 'FPvKvWzSzDZqgYmSZUetrkpUXSwo2VtpR4BynVYondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'WDCon', name: "Western Digital", mint: 'FLqH2jB2DZPJP5nnVFAakRKaNTcDZtq71Pnpp6Aondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'VNQon', name: "Vanguard Real Estate", mint: 'F3dMJ9H137YUNc9cpN3gBWDSq4MSRbTFtojH65Uondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'VFSon', name: "VinFast", mint: 'F3V1fKLKv7H8aNdt9TC6GQ3X4LayEfGHsPi8Umaondo', provider: 'Ondo', sector: 'EV' },
  { symbol: 'URAon', name: "Global X Uranium", mint: 'EvzskrQ3vUUkiMGG1DzfSDyG6H2WCMy3v9G8fzzondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'UNGon', name: "United States Natural Gas Fund", mint: 'Es2ipHL7qXBcLmZ4N7LP9PHBHaWaTMTAkxDwGGjondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'UECon', name: "Uranium Energy", mint: 'EYo8D3cLdF1CDeGms5M5VHyU52HJYinkMZ1cqvYondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'SOXXon', name: "iShares Semiconductor", mint: 'EN5pHc1LccUSojxb7kkyQi7v7iJN5RpDq6qz3DHondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'SNDKon', name: "SanDisk", mint: 'EJmUVvDqAdfH5zEohkdS4234bi3c6iunqEMobjmondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'SHYon', name: "iShares 1-3 Year Treasury Bond", mint: 'EEy57xbaLcUrN1HXj2vz8VWxeWFK1eZQZo4aWbrondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'SEDGon', name: "SolarEdge", mint: 'EAwP9LGNjTkQ2YeKE6CGKqBYtrJ6APFvRe7KCMmondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'RDWon', name: "Redwire", mint: 'E6KSaqjvqe2HiUpbEweRxLK4RimQddigm95H9Jaondo', provider: 'Ondo', sector: 'Aerospace' },
  { symbol: 'QUBTon', name: "Quantum Computing", mint: 'E4YowrHx5wm4RtSjfuvTqtNH3Wf7NEj5tYZGD9Bondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'PPLTon', name: "abrdn Physical Platinum Shares", mint: 'DwRtkbsaQMGAS3oMeEGYh6M5vH4X9WECsQgqHjAondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'PAVEon', name: "Global X U.S. Infrastructure", mint: 'DsLQ18ooPjiHYuiuQ5Jz8PNCpVaKe3FhAYpvMxWondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'OIHon', name: "VanEck Oil Services", mint: 'DnvbCqRuUYssmKVRBRNwkUnptHitH4ZZTt1KVuZondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'NEMon', name: "Newmont", mint: 'Dig28Tf1ufhCBAsjTmFkXCgcNgMqDMYj5A2rDQmondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'NBISon', name: "Nebius Group", mint: 'DiRshqNDE68bWbGdLHm1GwQ76MvWQG3af6w1NdQondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'LUNRon', name: "Intuitive Machines", mint: 'DiDWPZ7vQXfpaeQ8BX68XuDYeiQLv7diDxdeUpaondo', provider: 'Ondo', sector: 'Aerospace' },
  { symbol: 'KWEBon', name: "KraneShares CSI China Internet", mint: 'DVPSYdqWPLvNa8afnEqa3B9eDfTTWpGyUZeXvdMondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'INDAon', name: "iShares MSCI India", mint: 'DBNwt3FoYCKQWdfzxKFNZ4mzuz4Jz1iRzFf7HFzondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'INCEon', name: "Insteel Industries", mint: 'D8KT4Jd8qiKKTfkM8ejSKCpWGR1o3GFvnQGp5ERondo', provider: 'Ondo', sector: 'Industrial' },
  { symbol: 'IEFon', name: "iShares 7-10 Year Treasury Bond", mint: 'D4uWxzR5StYC6sTRhVts8Eboy3pmVtHeNC62dnQondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'HYSon', name: "PIMCO 0-5 Year High Yield", mint: 'CsN1Tyz467bSFLPGd6MJyZhPNtwDaWZtX8ixHWyondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'GLXYon', name: "Galaxy Digital", mint: 'CkWmEM2J79k6AjAwyQVHXteFucAL1zQrKLxLqJHondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'GLTRon', name: "abrdn Physical Precious Metals Basket", mint: 'CgnZbDNzBfaLyJqUtd4esKLShRp7RznQuwP4uQaondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'FXIon', name: "iShares China Large-Cap", mint: 'CeFbGYXDmkyfo1TXXzzZ512mtnCCewNohu6V15vondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'FLQLon', name: "Franklin U.S. Large Cap Multifactor", mint: 'CZ9GBn1okotqKNUUqoxk4PF2JVi59bw5GWvVo6Dondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'FLHYon', name: "Franklin High Yield Corporate", mint: 'CZ3FxxSto7tsjkSkqMek1C5p3RCFFmkwKqW57nbondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'FGDLon', name: "Franklin Responsibly Sourced Gold", mint: 'CYqLHM92EhmF83iNgfN4A1j2ckjsHigRvXu7xHCondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'FFOGon', name: "Franklin FTSE Overseas Giants", mint: 'CYAwMGyuNSDu7NpuccNwcxMNS5Bu9akxU2Jooyiondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'FCXon', name: "Freeport-McMoRan", mint: 'CY8ttw5rYCT6fFBJwqXofefqa7Ji9E8zfLmhRLmondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'EXODon', name: "Exodus Movement", mint: 'CJRoTbu98waCCuLFfLuJ2kXawLk889fqW4UAAbwondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'EWZon', name: "iShares MSCI Brazil", mint: 'CBKcmEvVg5EgE3W5hVSPcBYWh6TFVjQwbmYod9Pondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'EWYon', name: "iShares MSCI South Korea", mint: 'C8pSaSgjkiTWixS3GM6Hxd6HKnKrgAbY9WDgfVeondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'EWJon', name: "iShares MSCI Japan", mint: 'C6c7VcxuUYcV5YTsky5HM4PUmfwHTwsDD5DNwwPondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'ENPHon', name: "Enphase Energy", mint: 'Bp26APthMuM46gMFTo5KYpo7b92GN2xSCor7f9oondo', provider: 'Ondo', sector: 'Energy' },
  { symbol: 'ENLVon', name: "Enliven Therapeutics", mint: 'BncvtBGs4JqgYZwUoq3EN9q9HUFqJKTfWpvCsHCondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'ECHon', name: "iShares MSCI Chile", mint: 'BmXVAFyfpW7VuVYeWDtbFtLx7sek2mZt3BEsGgAondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'COHRon', name: "Coherent", mint: 'BXMkru8ded26p71gJ3AMMwJmwZaYYfQjRo8vbZzondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'CIBRon', name: "First Trust NASDAQ Cybersecurity", mint: 'BVdL3WUxtxUD4vXRWwqChJLbGxvfzZjBGPp63Wtondo', provider: 'Ondo', sector: 'ETF' },
  { symbol: 'CAPRon', name: "Capricor Therapeutics", mint: 'BS8zoc6pmALQnBhBDFak6eFhgGHjpebnHzsxApgondo', provider: 'Ondo', sector: 'Health' },
  { symbol: 'FSOLon', name: "Franklin Solana Trust", mint: 'BJhPr9SM7uZTZXHeSLYmUk7CjGQq1esFkVxPF5tondo', provider: 'Ondo', sector: 'Crypto' },
  { symbol: 'BNOon', name: "United States Brent Oil Fund", mint: 'BAU83kqEqhyiexfAMQhZZE5KnGogSqh17fJc44Sondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'APLDon', name: "Applied Digital", mint: 'B6WqvLGXdGqpw7qgxeb5EGiRZEYo2apWpQybjYuondo', provider: 'Ondo', sector: 'Tech' },
  { symbol: 'ALBon', name: "Albemarle", mint: 'B5KufqHkskgGYwMXtL8FSHgREAkMQvE3ykhH5Kmondo', provider: 'Ondo', sector: 'Commodity' },
  { symbol: 'IBITon', name: "iShares Bitcoin Trust", mint: '6JLG8iUkAuqiBhL3j2ckDMDf5oWAa6awmyaWezKondo', provider: 'Ondo', sector: 'Crypto' },
];

// ─── Trade deep links (always include referral + stock target) ────────────────

export const JUP_REFERRER = 'yfgv2ibxy07v';
/**
 * xStocks referral code. Query parameter name is `ref`.
 * defi.xstocks.fi reads `ref` on any path (`useReferralParam`) and stores it as
 * localStorage `airdropReferralCode`, then strips it from the address bar.
 */
export const XSTOCKS_REF = 'NEWUSER';
export const BACKPACK_REFERRAL = 'downunder';
/** Leap (Solana Labs trading app) referral. No per-token deep link exists, so every button uses this. */
export const LEAP_REFERRAL_URL = 'https://leap.xyz/r/4A33W';

/** Underlying ticker used by Backpack pair names */
export function underlyingTicker(token: StockToken): string {
  if (token.company) return token.company.toUpperCase();
  return token.symbol.replace(/x$/i, '').replace(/on$/i, '').replace(/pre$/i, '').toUpperCase();
}

/** Jupiter swap deep link for this mint + referral */
export function getJupiterTradeUrl(token: StockToken): string {
  return `https://jup.ag/swap/SOL-${token.mint}?referrer=${JUP_REFERRER}`;
}

/** Jupiter token page (info) + referral */
export function getJupiterTokenUrl(token: StockToken): string {
  return `https://jup.ag/tokens/${token.mint}?referrer=${JUP_REFERRER}`;
}

/**
 * Jupiter Perps stock markets (Beta, GUM orderbook, USDC collateral).
 * Verified live 3 Dec 2026 against https://api.gum.ag/app/perps/markets and
 * https://docs.jup.ag/user-docs/trade/perps/beta-markets. jup.ag itself routes a
 * selected market to /perps/long/USDC-<MARKET>; unknown markets fall back to SOL,
 * so only list markets that exist.
 */
export const JUPITER_PERPS_STOCK_MARKETS = [
  { market: 'SPCX', underlying: 'SpaceX', match: /\bspace\s?x\b/i },
  { market: 'ANT', underlying: 'Anthropic', match: /\banthropic\b/i },
  { market: 'SNDK', underlying: 'SanDisk', match: /\bsandisk\b/i },
  { market: 'SKHYNIX', underlying: 'SK hynix', match: /\bsk\s?hynix\b/i },
] as const;

/** Leveraged / inverse wrappers track a multiple, not the share, so no perps link. */
const LEVERAGED_PRODUCT = /\b(\d+(\.\d+)?x|long|short|inverse|leveraged|daily|etf)\b/i;

export function getJupiterPerpsMarket(token: Pick<StockToken, 'name' | 'symbol'>): string | null {
  const name = token.name || '';
  if (LEVERAGED_PRODUCT.test(name)) return null;
  const hit = JUPITER_PERPS_STOCK_MARKETS.find((m) => m.match.test(name));
  return hit ? hit.market : null;
}

/** Jupiter Perps deep link (long side; users can flip to short) + referral */
export function getJupiterPerpsUrl(token: Pick<StockToken, 'name' | 'symbol'>): string | null {
  const market = getJupiterPerpsMarket(token);
  if (!market) return null;
  return `https://jup.ag/perps/long/USDC-${market}?referrer=${JUP_REFERRER}`;
}

/** StonkScreener token page (sister screener) */
export function getStonkScreenerUrl(token: StockToken): string {
  return `https://stonkscreener.com/token/${token.mint}`;
}

/** Points / referral landing page. This is where `ref` is bound. */
export function getXStocksPointsUrl(): string {
  return `https://defi.xstocks.fi/points?ref=${encodeURIComponent(XSTOCKS_REF)}`;
}

/**
 * xStocks product deep link.
 * defi.xstocks.fi has no /trade route (unknown paths render the SPA 404, and
 * the US edge 302s the whole host to /geoblock). The catalog the app itself
 * links to is https://xstocks.fi/products#<symbol>, matched exactly — including
 * dotted LSE symbols such as TSCO.GBx, SHELx, and RR.GBx.
 * `ref` is included so the code travels with the link. The catalog keeps the
 * query; the points program registers it on defi.xstocks.fi.
 */
export function getXStocksTradeUrl(token: Pick<StockToken, 'symbol' | 'provider'>): string | null {
  if (token.provider !== 'xStocks') return null;
  return `https://xstocks.fi/products?ref=${encodeURIComponent(XSTOCKS_REF)}#${token.symbol}`;
}

export const BACKPACK_REFERRAL_URL =
  `https://backpack.exchange/signup?referral=${BACKPACK_REFERRAL}`;

/**
 * Backpack stock page for tokens on Backpack's tokenized-securities list
 * (https://backpack.exchange/tokenized-stocks/assets, mint → ticker in backpack-stocks.ts,
 * regenerate with scripts/refresh-backpack-stocks.mjs). The old /trade/<SYMBOL>_USDC links
 * returned "Market Not Found" for most tickers; /stocks/<TICKER> is the page Backpack's own
 * asset list links to. Matched by mint, never by ticker.
 */
export function getBackpackTradeUrl(token: Pick<StockToken, 'mint'>): string | null {
  const ticker = BACKPACK_STOCK_BY_MINT.get(token.mint);
  if (!ticker) return null;
  return `https://backpack.exchange/stocks/${encodeURIComponent(ticker)}?referral=${BACKPACK_REFERRAL}`;
}

/** Canonical in-app deep link for a token page (clean /token/{symbol} URL). */
/**
 * Mints whose bare /token/<symbol> URL resolves to a different token with the same symbol
 * (checked 14 Dec 2026: /token/mo and /token/ddog open the Securitize tokens). Links to
 * these mints carry ?mint= so they open the right page.
 */
const MINT_QUALIFIED_LINKS = new Set([
  'MzfS4jCbihsjBBXktuNNT8HvvE5ZujSTRHuCZNtfpZV', // MO, Backpack Securities
  'DDjmFXyk9jANEjJ9hdz7DmvN2guzPL8MqBF2vYbyDFZ6', // DDOG, Backpack Securities
]);

export function getTokenPagePath(token: { symbol: string; mint?: string }, opts?: { withMint?: boolean }): string {
  const base = `/token/${encodeURIComponent(token.symbol.toLowerCase())}`;
  const qualify = opts?.withMint || (!!token.mint && MINT_QUALIFIED_LINKS.has(token.mint));
  if (qualify && token.mint) return `${base}?mint=${encodeURIComponent(token.mint)}`;
  return base;
}

export function getTokenPageUrl(token: { symbol: string; mint?: string }): string {
  return `https://stocksonsolana.com${getTokenPagePath(token)}`;
}

// ─── Combined ──────────────────────────────────────────────────────────────────

// Remove placeholder tokens with empty mints. UK xStocks sit with the other xStocks.
// New Backpack Securities stocks go last so a bare /token/<symbol> that already resolved to an
// earlier token with the same symbol (Securitize MO, DDOG) keeps resolving to it.
const SUNRISE_NEW_TOKENS: StockToken[] = SUNRISE_NEW_STOCKS.map((n) => ({
  symbol: n.symbol,
  name: n.name,
  mint: n.mint,
  provider: 'Sunrise',
  sector: 'Other',
  company: n.symbol,
}));

// LUV (Backpack Securities) and LUVx (xStocks) are in Jupiter's stocks feed but were missing
// from the static list, so /token/luv and /token/luvx returned 404 while the site was on the fallback.
const LUV_FALLBACK_TOKENS: StockToken[] = [
  { symbol: 'LUVx', name: 'Southwest Airlines', mint: 'XseRUafvQDXZSddDFpsXQPBNggurszyztkh4TEnvEuM', provider: 'xStocks', sector: 'Other' },
  { symbol: 'LUV', name: 'Southwest Airlines Co.', mint: 'LUV9GB51PNZNRyzzyYK3rtqFfvDvWtRiXZ34wVq2HrX', provider: 'Sunrise', sector: 'Other' },
];

export const ALL_TOKENS = [...XSTOCKS, ...XSTOCKS_UK, ...PRESTOCKS, ...ONDO_TOKENS, ...BACKPACK_TOKENS, ...SECURITIZE_TOKENS, ...SUNRISE_NEW_TOKENS, ...LUV_FALLBACK_TOKENS].filter(t => t.mint !== '');

export { getSecuritizeTradeUrl, SECURITIZE_STRUCTURE } from './securitize';
