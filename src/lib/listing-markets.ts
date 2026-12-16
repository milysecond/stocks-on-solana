/**
 * Cash-exchange listing for non-US xStocks, keyed by Solana mint.
 *
 * Source: xStocks public assets API (https://api.xstocks.fi/api/v2/public/assets),
 * field underlying.exchange (MIC / country), matched to the live screener by the
 * Solana deployment address. Verified 17 Dec 2026 against https://stocksonsolana.com/api/screener.
 * Static on purpose: no runtime exchange fetches in the Pages worker.
 *
 * Listing venue, not company origin: US-listed ADRs of non-US companies
 * (BABAx / BABA Alibaba ADS, JDx, NTESx, BIDUx, SK hynix ADS, TSM, Novo Nordisk ...)
 * stay US. Absent mint = US listing (site convention, see StockToken.venue).
 */

export type ListingMarket = 'us' | 'hkex' | 'europe' | 'korea';

export type ListingExchange =
  | 'HKEX'
  | 'LSE'
  | 'XETRA'
  | 'EPA'
  | 'AMS'
  | 'EBR'
  | 'ELI'
  | 'ISE'
  | 'BIT'
  | 'BME'
  | 'HEL'
  | 'VIE'
  | 'KRX';

/** [market, exchange] */
const NON_US_LISTINGS: Record<string, readonly [ListingMarket, ListingExchange]> = {
  // hkex (88)
  'XsQk7zRMNmbgSr4ZnvANH4enGH7zkUAtahKuckYy7x7': ['hkex', 'HKEX'], // AIAGRx AIA
  'XsdP2Pc9F6UsUujiydSsBGZGNYpDMivEjNfQ1ytHD1P': ['hkex', 'HKEX'], // ANTASx ANTA Sports Products
  'XscQZXWUx2vw2cP1oQSBgRVJaky1pV6anaAKomxoFYn': ['hkex', 'HKEX'], // ASMPTx ASMPT
  'Xs3uhDYpQGfkeZ7rrzQgmozWQHC5uDLUa6iAN65qHM1': ['hkex', 'HKEX'], // BANKCx Bank Of China
  'XscpBVm2popZi9D3rPNEV5fyxonLfJeTZ8iFeowZQ9b': ['hkex', 'HKEX'], // BDWAPx Budweiser Brewing Co APAC
  'XsYoFGfijTHkmsFvTz2jwZh4557NqNUDBSUfbUpQXFn': ['hkex', 'HKEX'], // BEONEx BeOne Medicines
  'XsdyyYJSCDVHBdAujSoWnQEDBQi9Y85YxoGVueJNf1j': ['hkex', 'HKEX'], // BOCHKx BOC Hong Kong
  'XscjyoChdmwiZwDzQZQXEVFsyYTc6Bhfn9TzyfufjVd': ['hkex', 'HKEX'], // BOCOMx Bank of Communications
  'Xsbcv5nSVTc5A7jRZNe2Sg6VtgCyyb32SC2nnaPK5MZ': ['hkex', 'HKEX'], // BYDCOx BYD
  'XsvPonyU9dZWsZsT2rJ1MBRAmPw8gMtS7M3ERko8XkK': ['hkex', 'HKEX'], // CCONBx China Construction Bank
  'Xs1Pd2VsTd1MBDnnBNtH2V68Z5WPNtMmYmE9cuMoBcT': ['hkex', 'HKEX'], // CHONGx China Hongqiao
  'XsdSGGAQyFiEuCVyV5ZQgB79pXXpr7vZPm3nhvHwKzK': ['hkex', 'HKEX'], // CITICx CITIC
  'XsEV5rBKdRtbmVLXmCxTm6Dox3467drekVVwpupVLrP': ['hkex', 'HKEX'], // CKAHx CK Asset
  'XsjMBmvjeERTrf2odjQKQKFgBVWsiC5J9Mhe9eCNyfW': ['hkex', 'HKEX'], // CKHUTx CK Hutchison
  'XsgYr5PbwmUuQTDFwVDAx2M4KzZKwz2zvYMzg4Nuwym': ['hkex', 'HKEX'], // CKINFx CK Infrastructure
  'XsoHpcJS91HhgMCe9ApwgpXbXFjV4ZoYATsZ5WQM4RB': ['hkex', 'HKEX'], // CLINSx China Life Insurance
  'XsyGQnVqV2XoDzSGsHoemfpvpctbEMtqdBvRk1nGnLZ': ['hkex', 'HKEX'], // CLONPx China Longyuan Power
  'XsC1MeKZhxG5mv1h6oen9YVT2Skfxa3GMVkXymkTF8N': ['hkex', 'HKEX'], // CLPHDx CLP
  'XsD87ikehM9bu4pEdyT32TdMP2J5ph3F1uBCwEFdLUo': ['hkex', 'HKEX'], // CMENDx China Mengniu Dairy
  'Xsa8uVzPAfd1FwuHEhVXKFj9Nn2Bprn4DAzUw7Hz7SR': ['hkex', 'HKEX'], // CMERPx China Merchants Port
  'XswPXjBU9pJXRHLK7YrKYDNd3WUDGB6hpUdUeWQqMs3': ['hkex', 'HKEX'], // CMOBIx China Mobile
  'XsJuUp74tx8Hx9jUckKTTXYbtM99z99tK3zJLGgusHS': ['hkex', 'HKEX'], // CNOOCx CNOOC
  'Xsq94yaNbSREX4vckv2jKRaZziduQMQX3nwDm4eJNet': ['hkex', 'HKEX'], // COSCx COSCO SHIPPING
  'XsSWT1Cw3vemPuy82ATtfT8R347jctHVri1m2NzfD2G': ['hkex', 'HKEX'], // COVELx China Overseas Land & Investment
  'Xsk88vf8LbRSVFTd9nu7kBsC2hNpQt4UckiV7eLSct4': ['hkex', 'HKEX'], // CPETCx China Petroleum & Chemical
  'XsN23gnUFVBFR2RL9pQicMG1NNy56okJ9eTTQUSNubA': ['hkex', 'HKEX'], // CRAUTx Chery Automobile
  'XsptDxuTbpFNx9vic5CMDRiGzPDhNDcVp2i9bUdTktn': ['hkex', 'HKEX'], // CRESBx China Resources Beer Holdings
  'XsbsVbQ24JD4HKnrz4eLktPBgZEMX3cooqiFapFjUtB': ['hkex', 'HKEX'], // CRESLx China Resources Land
  'XsKFSq4aTzj9L2g1rqbdcewZH3bZNE2WwWBZKcGNxsX': ['hkex', 'HKEX'], // CRESMx China Resources Mixc Lifestyle Services
  'Xs22M1UvnSTzoiVopRbsYxcSFX4caT93eQgx27R8Xu7': ['hkex', 'HKEX'], // CRESPx China Resources Power
  'XspgPmoq1m39tGMLmourzxXgGmSLbjfxiytABBwGA2u': ['hkex', 'HKEX'], // CSHEEx China Shenhua Energy
  'Xs5hnQoLHnA2xeHaaxYGkCV2Kp12SwCEeCKBK7BW3gr': ['hkex', 'HKEX'], // CSPCx CSPC Pharmaceutical
  'XsWgkRwEBBWSzUTXX8CU84LpRheciMF8o6ZdSMR3Gny': ['hkex', 'HKEX'], // CTFJWx Chow Tai Fook Jewellery
  'Xst1K519UWCXvw2nKW6qHWfiUmFA3ybvvYpifzYhTWF': ['hkex', 'HKEX'], // CTINSx China Taiping Insurance
  'Xs9ZqDkZpNZ62FMdQeAQhz5a9fNQ7hXy2XCWDvEnpKn': ['hkex', 'HKEX'], // CTPCAx Cathay Pacific Airways
  'XsfTYmMC73C6xJsc5k92ZWBdQtEtmnRsVtkN9s5RPQZ': ['hkex', 'HKEX'], // ENNHLx ENN Energy
  'XsxsXLryvGn9xUBvkzcjNLR9C1krKy8YEySN7yVEyme': ['hkex', 'HKEX'], // GEELx Geely Automobile
  'Xs8q9nMs3HPqxpGqxRXaSrnVcMXPKkXzR9f9XT9doXG': ['hkex', 'HKEX'], // GENTEx Galaxy Entertainment
  'XssLkiDcsHvkTi2BXDLnXszTktNnTPBXFMVTvMBvVtb': ['hkex', 'HKEX'], // HAIDLx Haidilao International
  'XsW6LqAt4tGLAWu31ya4BQ9DLdpXeVEDSNZSqzbkYRC': ['hkex', 'HKEX'], // HAIERx Haier Smart Home
  'XsgLierNGzsEw1eziSPaKANRPfxXadZ6syo4WdGz2S7': ['hkex', 'HKEX'], // HKCGAx Hong Kong and China Gas
  'XsZQt7qW9vH5SWXZPsn1ZAybCSkq5MW2r6HGo891u1X': ['hkex', 'HKEX'], // HKEXCx Hong Kong Exchanges and Clearing
  'XsXQAtNjEzXfEotjKz6QQ9WHBdhbzMbPJDQfsc3UR7D': ['hkex', 'HKEX'], // HNDLDx Henderson Land Development
  'XskaoJotEKofUeTnxQfvoQuW2kbL53uvnDJqVXj7Gf7': ['hkex', 'HKEX'], // HRZRBx Horizon Robotics
  'XswoSyxJ3NayixJFM4y7JUNL8CFDrL68oUw7nr3Kbnz': ['hkex', 'HKEX'], // ICBCx Industrial And Commercial Bank Of China
  'Xsaax31N2dJnKtkDbbJfvdYgz1zWmgx3xaYf6yjNuWx': ['hkex', 'HKEX'], // JDHLTx JD Health International
  'XsrGQPAF78mZRdnYK9U7m9wR93h3zpToVGv9yAuQUzf': ['hkex', 'HKEX'], // JDLOGx JD Logistics
  'XsMotTTUju1CZRh88eCRM1Pm6f91qHh1kbmaBYdS85b': ['hkex', 'HKEX'], // JTGEXx J&T Global Express
  'XsSLd5P4Cxp6KoZExfQ5S2kKck7aJ7j1aSNGZJawe1R': ['hkex', 'HKEX'], // KBLAMx Kingboard Laminates
  'XsD9Zgip86m52ob2c9MNTtDVoin1KmgdCNUCCDwsEPF': ['hkex', 'HKEX'], // KUAIx Kuaishou Technology
  'XsxnZRxni2PYV3KTmfqJmZHFK1z55DV4pigWDuMZH8i': ['hkex', 'HKEX'], // KUNLx Kunlun Energy
  'XscTQ6FeMPkhTuhFsrCZRn4fBmGsvqnFmPKfbC9B24g': ['hkex', 'HKEX'], // LAOPGx Laopu Gold
  'Xs24LMGJHKC8Ta7KaBLQjWLx5RUhb8G5a2HJuEX6reT': ['hkex', 'HKEX'], // LIAUTOx Li Auto
  'XsLvCfSnXJjoVaAJENHxKRzCZaWJpyVQQfJgkHp9oXM': ['hkex', 'HKEX'], // MEITx Meituan
  'XsqWKBgLG6KbEFfpUJLbsKz2ZqYfhiPX2gRFLopFAaw': ['hkex', 'HKEX'], // MINIMAXx MiniMax
  'Xs85byjTdWv5Z3YpUqyJjeRaZsxQDz81skYjQKdPDZc': ['hkex', 'HKEX'], // MIXUx Mixue
  'XsfLyKBQbxGQu7jQk37Ev55Sb9hxfbiHxX7X3msqHTs': ['hkex', 'HKEX'], // MMGx MMG
  'Xs1myeXT9eHk3aAX2xa6LZ5AWBJzsDLc5RxT9zYqWAm': ['hkex', 'HKEX'], // MTRCPx MTR
  'XsZHUEeic6QiGEadqCje2zBoTxNX1B3857CjYkMEfuw': ['hkex', 'HKEX'], // NONGx Nongfu Spring
  'XswdQyQixsY7KWSGD25fjtjfwSoFHHsg8uiGMpageNh': ['hkex', 'HKEX'], // PETRCHx PetroChina
  'XsFRjWSNaDPz9nVYUsSky5dJKjN6W5JupHCHbNwg4mE': ['hkex', 'HKEX'], // PICCx PICC Property and Casualty
  'XsioL5whfekeqi92geGL9hqkDWJ2XuDbXDcmBkJktro': ['hkex', 'HKEX'], // PICOx Ping An Insurance Group Co. of China
  'XsyQU594M51pbhveG89CPanCJHPJt1tjLJroKMeHrmm': ['hkex', 'HKEX'], // POPMTx Pop Mart International
  'Xsb9LAiNr8LAGa8G9Uo1UxoWKs43adKvhXTdTtFt7mo': ['hkex', 'HKEX'], // PRADx Prada
  'XsZDpnjZWLY4yN5FMgTg2GZSdH7ZpWuHPYsooTKXH6u': ['hkex', 'HKEX'], // PSBOCx Postal Savings Bank Of China
  'XsQqMhANWwSjKHAV2rEN1yGaBRxSBRbFGxwzmfjJcBh': ['hkex', 'HKEX'], // PWAHLx Power Assets
  'Xs8w8HvDjT1DxYeHzhSkRT8wYUahJB9kRC7Fuiic2Hf': ['hkex', 'HKEX'], // SHEINx SHEIN
  'XsgiiLos4YromwpmshTMTN6z3PSbD51HSn9k9xysujp': ['hkex', 'HKEX'], // SINOTx Sinotruk
  'XsUtvf2GurvELy5dM2cHVZHZ4ufkviBv6gjQFfKKHeL': ['hkex', 'HKEX'], // SINOx Sino Land
  'XsLwAZXq8MyrkrdsfmPoRxrdQMvGjwveSK9Ug33uRku': ['hkex', 'HKEX'], // SITCx SITC International
  'XswbKzrwuU9XaDu5w5xLXFwSwr9AbyusuP8SMYirr49': ['hkex', 'HKEX'], // SMOIHx Smoore International
  'XsyeAGJ5CS1uDtDcnFaHTW3QCF5eL2CAt8vcrRBeAs5': ['hkex', 'HKEX'], // SNBIOx Sino Biopharmaceutical
  'XsFRth3iT4KjYSzVvWpdeFhFjzdguCFiv3zMWJEodsF': ['hkex', 'HKEX'], // SNDSCx Sands China
  'XsVpajrhXA4CffEm652abYSS2iDiKnLnarPYxaokYis': ['hkex', 'HKEX'], // SUOPTx Sunny Optical Technology Group
  'Xsxr7Bmw3Sj4ib4RziMw3CZuFVfCUgFuXi4W5bbmrV4': ['hkex', 'HKEX'], // SWPRPx Swire Properties
  'XsvkFi5zMUCQ9Ynzjsu2d5wcpTEZBW5ZRggHhDBUwRC': ['hkex', 'HKEX'], // SZIGHx Shenzhou International
  'XsXb7KCxcxTi6hqWfYyEe1kpTwtiCeU5TJbEz8N7RWn': ['hkex', 'HKEX'], // TCENTx Tencent
  'XsMMFdkb82bRyNcwXxWZQqkurJuzdqZ5Wf6ydd5exBe': ['hkex', 'HKEX'], // TNGYIx Tingyi
  'XsQDsbd6nqERiTZY2TkBheUG53QsewgCa2eaCSS4PYe': ['hkex', 'HKEX'], // WHGROx WH
  'XsXQY2nH5bKDLEHwigMzqnmicscdXei1MhduRZeF4F3': ['hkex', 'HKEX'], // WHRFRx Wharf Real Estate Investment
  'XsQqWNfMfAVg8hSfGMFzSvEfqwhid5qcZVmm6ny6g3a': ['hkex', 'HKEX'], // WRFHDx The Wharf Holdings
  'Xsza1ZaAjp3SfM5ejn7BPdNCJePtSh7iLK58rqF4i1z': ['hkex', 'HKEX'], // WUXIBx WuXi Biologics
  'XsR6TFYY6ndQeoLS1XAX8tjPF2t1xYQDAzRYESfGK7y': ['hkex', 'HKEX'], // WXAPTx WuXi AppTec
  'XsakKPtdcDAk78qkX3vqdJucecauLw6tcL6BJhG5nA8': ['hkex', 'HKEX'], // WXXDCx WuXi XDC Cayman
  'XsvP4b65AoC8f2hEuXj3yAKzRCLtW4aCQupZcuK1vAe': ['hkex', 'HKEX'], // XIAOx Xiaomi
  'XsPRsZhqX1Ef1n7bwLtyA6hZPP96Gp99H11MHHA9UQ5': ['hkex', 'HKEX'], // ZHAOMx Zhaojin Mining Industry
  'Xs64245JybP9rgXJZJZcxKKRwqJnRpGKzoKtVNcyhoS': ['hkex', 'HKEX'], // ZJGLDx Zijin Gold International
  'XsqTazuCbA9qVFwqEGCo3znjtgDjtrTftpHohpDG54a': ['hkex', 'HKEX'], // ZJINNOx Zhongji Innolight
  // europe (213)
  'Xsi8u83ksBM5BgTDxVnF859vu9MreoaNqAnoawMVESg': ['europe', 'XETRA'], // 4GLDx Xetra-Gold
  'XsszLiKRejZjtQmo2rMp3by4obgGvSVWGgFxYqU7dVu': ['europe', 'ISE'], // A5Gx AIB
  'XskX5tputmVo1uUb7uSg27iuEpyQ1SFn53y9YR3Y6WX': ['europe', 'LSE'], // AAFx Airtel Africa
  'XsubSc7YfpRsK6PbLVnK3XCZRJkQEkkiRhvG9f2JQan': ['europe', 'LSE'], // ABDNx Aberdeen
  'XsWsRPQPNCtZj5G5k8bWRdAfd1x55Ct7qkHUiSzXZNH': ['europe', 'LSE'], // ABFx Associated British Foods
  'XsmwWanrBkCk1HB9QCBWbjDnanvmW5v8JuzEGKAU67X': ['europe', 'EBR'], // ABI.BEx Anheuser-Busch InBev SA/NV
  'XsnSHjstf65gXzCjiGWaURcphNkxApTSBjsVvfxb2aj': ['europe', 'AMS'], // ABNx ABN AMRO Bank
  'XsLnfjBZ8Sfu3bXRgimm6au1cWJhJYK9piFaQXgxXSS': ['europe', 'EPA'], // ACA.FRx Credit Agricole
  'Xs7R3jaM82u5LX176h2HpW1UpFay5TmktZLkghi7LvW': ['europe', 'BME'], // ACS.ESx ACS Actividades de Construccion y Servicios
  'XsRvuD1mwpmu88JkSpgGa96dEabrWLsv49uAZXXpBMe': ['europe', 'AMS'], // AD.NLx Koninklijke Ahold Delhaize
  'Xssa8PW8vfp3DbCEBY1LbV6sXpFd1foqBdfk5VPLNgV': ['europe', 'LSE'], // ADM.GBx Admiral
  'XsbDDj6DhcEGQNT8gVbMcXRJ6NiHUrNjpuzMMt67GbF': ['europe', 'XETRA'], // ADSx adidas
  'XsBL4Qn9rWswvZ13k6Zt7rSKoQXfqfQ6iXX1VKEwdBm': ['europe', 'AMS'], // ADYENx Adyen
  'XsaEVkK2dKSBmJKee4uWkwqviTxng7cp76LHFbLF3u1': ['europe', 'BME'], // AENAx Aena SME
  'XsYmcuPsjC55LFnDGmD8S72VvZEc21UiLNUWR7uKdnR': ['europe', 'EPA'], // AI.FRx Air Liquide
  'XsH7p2FDK2cF5AWZ6Mp9y6kbaNTQHvSYS49C22fDZpG': ['europe', 'EPA'], // AIR.FRx Airbus
  'XsKU1nPbnBTpVegUrMaapscL7thNmQTq365eLYidPZa': ['europe', 'LSE'], // AJBx AJ Bell
  'XsXsieF8EQQj5jNR4MjocLv49DYE8QbRmdjE2DKvR6W': ['europe', 'XETRA'], // ALV.DEx Allianz
  'Xswno7eKuDGK8Gc71BMequFBSzuafBqce5bU7gw3fqW': ['europe', 'BME'], // AMS.ESx Amadeus IT
  'Xs1HiAY2BitDiQVebt2EJ6TFueRLia5ujSGqnh3vp3w': ['europe', 'LSE'], // ANTOx Antofagasta
  'XsAta4RNGomBAoo5k68MkQNXiwa6azEQJFQ5e7hwhs5': ['europe', 'AMS'], // ASM.NLx ASM International
  'Xsuq2i3pPWHHM8o8i2jgvD9uAU6Kkzosi335iKRa1my': ['europe', 'LSE'], // AUTO.GBx Auto Trader
  'XsRUVKNpti3iMz5pU7nUTrfGHLVuLUKuh3qxXSsE9wZ': ['europe', 'LSE'], // AV.GBx Aviva
  'XsnpBvWb5ZUcVb9MhDUt8Jir8RyaFADjVujpF3REcME': ['europe', 'LSE'], // BA.GBx BAE Systems
  'XsPJ7qgHgLGn78JVNuoMGsCXQsThJQmxcp3yGK86X5X': ['europe', 'LSE'], // BAB.GBx Babcock International
  'XsvrdpTRckZCkSVzFji1KYzZvVMbgnC7ceAQQWJf5sz': ['europe', 'BIT'], // BAMIx Banco BPM
  'Xsj83vfdGZqBQ6pTHJ7PRqWQBnm9UgUzWqT2fUztwme': ['europe', 'LSE'], // BARCx Barclays
  'Xs3cFpw3ZtrhCzjuoNKM72EC2Bb4P3nGc8ECK4VMS6t': ['europe', 'XETRA'], // BASx Basf
  'XsnHFPDQiWVbmZobbRvneRpvY5BL7AGKcJ9kMJGvUgk': ['europe', 'LSE'], // BATSx British American Tobacco
  'XsrC2CvvnrZa2A3F8coDpviJymiDmTjYiUWtaKE6G1u': ['europe', 'XETRA'], // BAYNx Bayer
  'XsP7v4TvM1BUpufG8deESLCQxsVNTpptc6u7VKoQ6Lw': ['europe', 'BME'], // BBVAx Banco Bilbao Vizcaya Argentaria
  'Xs6aBbsUaqRPpA1dCW5VTr3nytceSMFqf126ZixvFPk': ['europe', 'LSE'], // BBY.GBx Balfour Beatty
  'XsfhCNp1soH7UaKwWCTiBiAa51n73XGY1pNLJDVrFNc': ['europe', 'XETRA'], // BEIx Beiersdorf
  'Xs4gTbX4XBcHxQq5qFSn56zhuoe6NKwsSqKk3LoX226': ['europe', 'LSE'], // BEZ.GBx Beazley
  'XsbAuLnxt5JVLzcLC3nCo4h3jnRiFqxXzauVe4bHvDp': ['europe', 'LSE'], // BGEOx Lion Finance
  'XseXMu35TstUhDHfyQZJjt8Gk3k1Ki7sNgJ7zyr5CNA': ['europe', 'LSE'], // BKG.GBx Berkeley
  'Xss3w6AXstRPA696R5CsefzHPMvmTY1ZTbEG4m8eccx': ['europe', 'XETRA'], // BMWx Bayerische Motoren Werke
  'XsWKvozUT6KwSS3n8jFPb9gHi8WfScwo9bKcTwy1VGT': ['europe', 'EPA'], // BN.FRx Danone
  'XsofkoeXZcCrkaoLfv8Ew26rCxiR2csFf13BWJxm7C3': ['europe', 'EPA'], // BNPx BNP Paribas
  'XsWbP9zRLF5i3N7oMvh9unjTGJ2BHkFAvef1ZbPca23': ['europe', 'XETRA'], // BNR.DEx Brenntag
  'XsV7rBpwfAQVkKK1NmNTCMzJQvsVwXYxFciVYXeA9nV': ['europe', 'LSE'], // BNZLx Bunzl
  'XsBN1ma4t5qXn5Pwkv36ySQsZ8DnhA9HiU9NXRXffBK': ['europe', 'BIT'], // BPEx BPER Banca
  'Xsdj6kUSZo4jUq1bpJ5bh9z4deR1fVY6Fn8e2ySvrkJ': ['europe', 'LSE'], // BPx BP
  'XsijAxbQkBewsynCHDdEgHWavY3pwuRkJfGi8jNdAnL': ['europe', 'LSE'], // BRBYx Burberry
  'XskY8Q5ZHvhVJuBBor4iVjCbztSfBV4hsmEtoa9vPnT': ['europe', 'LSE'], // BT.Ax BT
  'Xs7Lv15gA3Rjf5W7jVjcLAnjce7LKHSknMRHBVAyNzT': ['europe', 'LSE'], // BTRWx Barratt Redrow
  'Xs8NtGgTwwHAjdDvdhjcDBDYbEoF39ggi5QKKAwWu97': ['europe', 'LSE'], // BWYx Bellway
  'XsW6ZU3ZmzHTQbnh9DPQYNP63TvyynftkxNeaaqPpFt': ['europe', 'BME'], // CABKx CaixaBank
  'XsVB6LVx2CNYn45pGLz1QFmGtp57QmkNGUrRCzK2MMV': ['europe', 'XETRA'], // CBK.DEx Commerzbank
  'Xsox8WPr1nuUYChxKKzXbwAdAUdtD3B62RBQHrwB2ws': ['europe', 'LSE'], // CCC.GBx Computacenter
  'XsNZhxqPhitSup6kZr8NUZZnhGzZy4JiYsPwJUCwuCu': ['europe', 'LSE'], // CNA.GBx Centrica
  'XsHLQwsoerK6E5QHXgbpbCBtEXKhe9sYkY4FEnxYPgd': ['europe', 'XETRA'], // CON.DEx Continental
  'XshoX6qy11Q4HHcaJKU6h7JVmVqXiAXPLACiGLqLTxZ': ['europe', 'LSE'], // CRDAx Croda International
  'XsPsxxEWjRBX2tbdBNdPt9qxBBvHJvnahzeYPjNeBXL': ['europe', 'EPA'], // CSx AXA
  'Xsftt2xCow4ZccztK3ai3tV8qjfNvMbiUMYmQUknLNV': ['europe', 'LSE'], // CTEC.GBx ConvaTec
  'XsmG4XcqGRyjuk6j6mAwT7QeVPom76GbXipBZ5TkirK': ['europe', 'LSE'], // CURYx Currys
  'XsESJA8L13skRorjkG6pMxKk2cPLthCeXoDsThiLhzc': ['europe', 'LSE'], // CWK.GBx Cranswick
  'XswCrDp1WgEuNg6RmNsv3U3anukLKnbXxgiWn5pPAwz': ['europe', 'XETRA'], // DB1x Deutsche Boerse
  'XsJtYDk8eG2qf3ATqYypkA1PM58KR9m4bXfZSx7eyAm': ['europe', 'XETRA'], // DBKx Deutsche Bank
  'Xs1wXKkamrcVCAhf3V9nej43Ew278Szc55zKUxJHYvN': ['europe', 'EPA'], // DG.FRx Vinci
  'Xskk9MXXX59dgwbj8hSZZUCc6RCyVVE2jLk7AsAQhyw': ['europe', 'LSE'], // DGEx Diageo
  'XsxaG2ebJjFE9iJgZX6oLUnk6pbVs1fbDgKbDmunVE4': ['europe', 'XETRA'], // DHLx Deutsche Post
  'XsF4YQ8jUR5rRPoGdwSCEmJ9xrfJ2vorWoMxyzFCJp2': ['europe', 'LSE'], // DPLMx Diploma
  'XsTf4WyqGhigiQC8mg3RHresyrwT5M9hmWKnvrnZ7wm': ['europe', 'LSE'], // DRXx Drax
  'XsZcamAGFscRJ7K3R4DVm3gZ3u2HwTJCiqWuCPJ7i43': ['europe', 'EPA'], // DSY.FRx Dassault Systemes
  'Xs1tsA9oB9dMu1H2qXcL21ejvRQ7r2rCe1a4NdMY4SH': ['europe', 'XETRA'], // DTE.DEx Deutsche Telekom
  'XsGkGQJY428VKyC3keq8uScFhpNfGAuqf4nhnUSweaz': ['europe', 'XETRA'], // DTG.DEx Daimler Truck
  'XsqDAfKb9ayWsqgLXL7jJWq9ghWmD58JjJARQZ5ujgr': ['europe', 'VIE'], // EBS.ATx Erste Group Bank
  'XsixUHqqDoX4mrfFTt7rB96xmbfC9T28WfpnJDkwEK5': ['europe', 'ELI'], // EDPx EDP-Energias De Portugal
  'Xs3qTSWcLp9WP4BH8ihLcFsRLzv8CRw2tWHymhEfyTx': ['europe', 'LSE'], // EDV.GBx Endeavour Mining
  'Xsx8oMRhZrWSjPYLfwzYD7Y2JGZSNZkYnQdD7hqW3cr': ['europe', 'EPA'], // EL.FRx Essilorluxottica
  'Xs9a4pqLkmAw8yw1qJ6Pti61v7vnZbJ7wH14FYAvNrU': ['europe', 'BME'], // ELE.ESx Endesa, S.A.
  'XshcRvneh6GUWeFNREY6bKRGHZvPK7C44TQyykaoaTf': ['europe', 'LSE'], // EMGx Man
  'Xs9JAHryA5XqRdFun661HpisAte6o2pLD9NHGXrCzbP': ['europe', 'BIT'], // ENELx Enel
  'XsAoaKGj4moP8NEy5TLaAx6xGkDeotR88NKs2MJhEhj': ['europe', 'EPA'], // ENGIx Engie
  'XsfLFzBuLUxzfFVZ3p5XAnfskhZSj1V8rVqfguotJ8w': ['europe', 'BIT'], // ENIx Eni
  'XsBhqaPj2vtFEo6QRRTZLdSK7eQNwpir9MMwGYugebL': ['europe', 'XETRA'], // ENR.DEx Siemens Energy
  'XsSZgwA3SCj5n6TEtkpfUweKXUuZWFgAJtn7SmkBBMV': ['europe', 'LSE'], // ENTx Entain
  'XsJeQnnpJMhVYy1jYdpWHiypozekUWxcJBPo7dpNhWS': ['europe', 'EPA'], // ENx Bouygues
  'Xst5eEMX3MBuph8Sn5y7YhDiU6LxHmp5hE2E7rf3azn': ['europe', 'XETRA'], // EOANx E.ON
  'XscBXwj1Xq7g5ayDwJCFUGF3UDxxsVVCnZuwpxMxSQ6': ['europe', 'LSE'], // EXPNx Experian
  'XsesxTsqWLzkSW4vPsRwyQQnKjB7Y1ZCP1F2KS5FbPL': ['europe', 'XETRA'], // FMEx Fresenius Medical Care
  'XsNSTSEzdqCoBvKgNT2EMt73owjLRygThZmWp9K5dTF': ['europe', 'XETRA'], // FRE.DEx Fresenius
  'XsLQMGy9R2u9nHvh3G7qbtRyREEXvXpUfjjmdLaxGcd': ['europe', 'LSE'], // FRESx Fresnillo
  'XsR8kfp3Lcb1Aqr2FqhXh2ZwjxuV6BDVJGiGvF8tmhd': ['europe', 'BIT'], // G.ITx Generali
  'XsVujV4pTUpKppz44vC9GCafMxDManKz43E7bsXHmQB': ['europe', 'XETRA'], // G1Ax GEA
  'XscWTDicuJBVAEdH2EFsdMuWHdXRtWc5bhGydcpMQDr': ['europe', 'XETRA'], // G24x Scout24
  'XsmZTCZ66HMRvK87zwbicJ9sthjqvu5GVbRV57mgTpc': ['europe', 'LSE'], // GAWx Games Workshop
  'XsufreT4h5jMjPU5urLyujgmAGcnwaQFjaRkPv8QEwY': ['europe', 'EPA'], // GLE.FRx Societe Generale
  'Xsz31C1hLJRXCxcaw84pMhkUHdF54B5MSFdTWYLZ4Rh': ['europe', 'LSE'], // GLENx Glencore
  'XsXXe4iwbJv1PkEgKzGL1oSrVtWT6QDD1qtuahFTfs7': ['europe', 'LSE'], // GNS.GBx Genus
  'Xs1D8Yx8LY1gvRSXQZgyoapZDE6Yt8uM5QZDtunbQ4F': ['europe', 'LSE'], // GRG.GBx Greggs
  'XsyE4s6Q9qdmAcRAMETHQsSXRBXL8yEov9AuXbfHrVW': ['europe', 'LSE'], // GSKx GSK
  'XsCb3TJrQb5f84KcDPsJSFf27aXfZkjK13J7v2T5zXG': ['europe', 'LSE'], // HBR.GBx Harbour Energy
  'Xs2Q1yVnE9759fKeP5p8du8X3yWq41bvN6AQ9pjwXGv': ['europe', 'XETRA'], // HEI.DEx Heidelberg Materials
  'XsCGaZoU9DkWDtbc9HYDrMHpvFwmUWbPwoNvTvymY1A': ['europe', 'AMS'], // HEIAx Heineken
  'XsHB8frhDWW3RJKWqdNVEbeoeb4GTb2NdNKxDy7mecm': ['europe', 'XETRA'], // HEN3x Henkel
  'XsFWXQ48hsQxeYdoJg1tGsfANfFHPs8kbJZL8kkFgj6': ['europe', 'LSE'], // HIK.GBx Hikma Pharmaceuticals
  'XsNdESrkPBsGBunmPxvjkwfxLmBHn2yFukbLQpNzDBx': ['europe', 'LSE'], // HILSx Hill & Smith
  'XsaX2uNTuVMLS9suc8XfPmUqgjtatcJKgdfRtnXJ4pf': ['europe', 'LSE'], // HLMAx Halma
  'XsYEEhCgtTKiVyZFBNKGLG4st4Ken7anB6Upv9cb7ih': ['europe', 'LSE'], // HLNx Haleon
  'XsHs3iYBnRi6odd4oLBnNfym6YmXQktgMMhdUh5NbW7': ['europe', 'XETRA'], // HNR1x Hannover Rueck
  'XsKsPamfryA5LSE9u8LHdwUwTY13W7sF42xz6soQR7w': ['europe', 'XETRA'], // HOTx Hochtief
  'XsJS9S85GVheT49XJ44PDiL2N2mUL6Sn9P1HgNePavP': ['europe', 'EPA'], // HOx Thales
  'XsiABbf6PQ8oPyZhqWg9LFTh8K3xMbZWp3ybjhyhE9d': ['europe', 'LSE'], // HSBAx HSBC
  'XspeLbZhQF4oGcAPPJXhtfAToSMh273TBFSh77B47dv': ['europe', 'LSE'], // HSXx Hiscox
  'XsderJhLTce957LZDcv8xkuRmjSU3AoaSbAWmf8BYHw': ['europe', 'LSE'], // HWDNx Howden Joinery
  'Xs1Y89cAPbtcPfkwmKY5E4EaET1SsLxwQ63pa6MR2YZ': ['europe', 'LSE'], // IAG.GBx International Consolidated Airlines
  'XsWdPzfskUXR6dX5CPqssrkkTFV12Dc88M6QfFMMnz1': ['europe', 'BME'], // IBEx Iberdrola
  'XsWbh78UsRczCGeJz2xAojo918D13ks9dst83AbscyS': ['europe', 'LSE'], // ICG.GBx ICG
  'XsPcwkrPjBP73DGatGG9Hxbac1u8HJjo8jZ9S3RwUfR': ['europe', 'XETRA'], // IFXx Infineon Technologies
  'Xs5Fz9gcBsdz4NnLeTfcMNtE3qgFeXWugY1NctAmEGh': ['europe', 'LSE'], // IGGx IG
  'XsQCHobH4od9Yx67dDShF2YG34XYqApCeHVuvj9kchM': ['europe', 'LSE'], // IMBx Imperial Brands
  'Xsyi8wDoaaArbZKnyFAVz9LJhed9iLeNxT586QwPwR6': ['europe', 'LSE'], // IMIx IMI
  'XsdWpVSHxm4AZShvAkLBRa5PCaJq3LCdaamJGxgJLrd': ['europe', 'LSE'], // INCHx Inchcape
  'XsM8Hrm1jMh4yAH3DpoVR66YNDV1a4xf5k2mmHv6Wqk': ['europe', 'LSE'], // INF.GBx Informa
  'Xs9faakxis3fMLrycgTtXQngHMZZC2cnfYCeCUjMvMN': ['europe', 'AMS'], // INGAx ING Groep
  'Xs2Ejy1fMZtHrC4yb9nM4XzsVHVKnJEENi9PZmPqo1L': ['europe', 'LSE'], // INVPx Investec
  'XssboQ4BReUAcaDjs1nRFHiKxY8VNyXMpS4KQw29DHz': ['europe', 'BIT'], // ISPx Intesa Sanpaolo
  'XsneYR4U4FLeLrbg7vW8Ak2SL2moZQJsnTKUurqNFhc': ['europe', 'BME'], // ITX.ESx Industria De Diseno Textil
  'Xsm81A6dr8mgCUBWPXSV47M2m8BkzFkkcq81vTMGqCL': ['europe', 'LSE'], // JD.GBx JD Sports Fashion
  'XspWMbBUhgPE8GiARimRhFao6xAtk65qkbN7yz7pVv3': ['europe', 'EBR'], // KBCx KBC
  'Xs6aNo7u55poct2Xximmqxx7yCRBqAfMpywgVF2mvPq': ['europe', 'EPA'], // KERx Kering
  'XsN6LCaYcQq8Gn1awaCdMge96gHyGaqFBmHmv8Zj2FW': ['europe', 'LSE'], // KGFx Kingfisher
  'Xsyv3e3WaVQ57Kcjum3ofoEk1iTGw4xWMLyfnmceiCA': ['europe', 'HEL'], // KNEBVx KONE Class B
  'XsB9eVfHme1ZNE7yA6Mj5EdeC3KesmyYBuFH5zCsSLD': ['europe', 'BIT'], // LDOx Leonardo
  'Xs15uYmUhCJzemqtBvfVEfMW5KTPsuKMZg2MDL1rwxm': ['europe', 'LSE'], // LGENx Legal & General
  'XskhwomYHra5YRCmeH3PtiCZY9Lx9QprrxvREdk1YEQ': ['europe', 'LSE'], // LLOYx Lloyds Banking
  'Xsq9AE4EeEZMVegGhh2CzduBYN7iAxUMyHD72QHR2P9': ['europe', 'EPA'], // LRx Legrand
  'Xsgqwc7TpDNsYD8j4MLTzwqJuECdAcvW4jB9S62FDfX': ['europe', 'LSE'], // LSEGx London Stock Exchange
  'XscYuBxzm8MrpZdAnfo5D5UTQdgQJirs45mB12bpLh6': ['europe', 'XETRA'], // MBGx Mercedes-Benz
  'Xsqqd3jgJH5K1GfLZ26mSG4DP3d6g5xje7zutrVqzs4': ['europe', 'EPA'], // MC.FRx LVMH Moet Hennessy Louis Vuitton
  'XsGy52e7g5whVEwDxXoN7JNxyfffh4Rr8QYvsXRgyNU': ['europe', 'LSE'], // MKS.GBx Marks & Spencer
  'XssHXVZ9kS8BHYtiNSpJkJbwKHYLtFEWffxdVkb5jjB': ['europe', 'EPA'], // MLx Michelin
  'XswrDgJ2NABYfT7TZzvkVG3XqSFRDkq2weMxeCURFxh': ['europe', 'LSE'], // MNDIx Mondi
  'XsBdWEWbrhQn3JUJA9UtmfatyQfWHtsczb6kaCFbPAF': ['europe', 'LSE'], // MNGx M&G
  'XscHDFHM4D3es53tvaKiQZd5jxcrQ21HJTDmbN8iM7S': ['europe', 'XETRA'], // MRK.DEx Merck KGaA
  'Xs8gEF9vKesfaRWz47hTQdiwi6DP55cQwbmZhmF5mYa': ['europe', 'LSE'], // MROx Melrose Industries
  'XsGqdhKkM7DNppdwtDsrjodypzPvGbchyfE3NiuW5vv': ['europe', 'AMS'], // MTx ArcelorMittal
  'XsQjhmAtvidv654AAcbagbRiPnhibNpdmpirHyefKch': ['europe', 'XETRA'], // MTX.DEx MTU Aero Engines
  'XsZcmxHJ9hwHirqXKGPR9Kr1pSQrr6amfNVkyrfer5Y': ['europe', 'XETRA'], // MUV2x Munchener Ruckversicherungs-Gesellschaft
  'XsQsUer4SgQ5yzd1R8hPyLmX7PLsgxgYnnnfLsni6h1': ['europe', 'HEL'], // NDA.FIx Nordea Bank Abp
  'Xsf3EXVHiVJv5YqaPLLT1rgdyuyacDyWEsn3HqkZfXn': ['europe', 'HEL'], // NESTEx Neste
  'Xsa4x5GF2utijLC8uY1DmPYKRpeHk9BT2QXkQD2ZRyz': ['europe', 'LSE'], // NG.GBx National Grid
  'Xso9NBGGLwX39AHfBUj42BkSTkaa9ZELUuHgwxj5qUW': ['europe', 'AMS'], // NN.NLx NN
  'XsFfsZoECWgKedfemP3CutNG65XYCbP1qiuwMmaNMZ6': ['europe', 'HEL'], // NOKIAx Nokia
  'XsVXnJqySwKVHq3stnK9EKc7criyv5oTtrid7UJQot7': ['europe', 'LSE'], // NWGx NatWest
  'Xs6MKSza8obeoELdtqLfdr68QerhhQsYkEaqe56Wzez': ['europe', 'LSE'], // NXT.GBx Next
  'XsdyddHRL1XLxwgFuCPjvzTJKjYmuKySz3wgaSuW424': ['europe', 'EPA'], // OR.FRx L'Oreal
  'XszNb4o75FjBUXnjaBGiCpRynxNCG9CC13SAenBar4Y': ['europe', 'EPA'], // ORA.FRx Orange
  'XsbXgdyGd1uFridzLBSRPfVbNfayY9e6t9s8MsHjfFw': ['europe', 'AMS'], // PHIAx Koninklijke Philips
  'Xs5CavUKFk1UFDwp9BYRFWso8s8mv9Z2ZQ5kZausrMM': ['europe', 'LSE'], // PRU.GBx Prudential
  'XsMYP6ZyZTk2AqKbRRVRuDjBKYajB8sQw91SEsgBpNt': ['europe', 'BIT'], // PRYx Prysmian
  'XsJJviVjnT7MjnkPierCHLBTUHrhG7yj8Drscvb5x4Z': ['europe', 'LSE'], // PSN.GBx Persimmon
  'Xsama45PWCDWjND9x92h7C7uNLbqX76VubnyvYBvku1': ['europe', 'LSE'], // PSONx Pearson
  'Xst2TpX5NUku9V5hTgfviVJyaNDpoXHiGvLb4QHqEVT': ['europe', 'BIT'], // PST.ITx Poste Italiane
  'XsvXmQavXeU6yofhbaSezn67KPcuZWFyLobZhzdTtSv': ['europe', 'EPA'], // PUB.FRx Publicis Groupe
  'XsnH7ygRhCXD5fHcXNarwXpVYyrSfypg5w67neevWf7': ['europe', 'XETRA'], // QIA.DEx Qiagen
  'XsTzDSVHNfFRcbXY8LVnkDgg54FGrpDGzgR1exVf9Cu': ['europe', 'LSE'], // QQ.GBx QinetiQ
  'XsBs8gVk5onjugkDigC45ixK3FadqH5kAxjGHEvfSdE': ['europe', 'LSE'], // REL.GBx Relx
  'XseXh4XjLGztZEe85Bo5UxqQYDYjMArD82mzuiUzAaF': ['europe', 'BME'], // REPx Repsol
  'Xs9NwEoMq2ComFFdeLpL86C4JskQrCbypuZAR3DKwTU': ['europe', 'XETRA'], // RHMx Rheinmetall
  'Xsoxnt9fu9WTdk6US17DzAoQxFTQAzFT3dC3eYfDLnN': ['europe', 'LSE'], // RIO.GBx Rio Tinto
  'Xs9NjN5ksSXMmjRhZkUG6JfQhMTTE1X8hNH5mVbnQ6v': ['europe', 'LSE'], // RKT.GBx Reckitt Benckiser
  'XskuQqtFnkwRXvFTPTuVcHgNV34XnqNM2ZkY4Pf9tWV': ['europe', 'EPA'], // RMSx Hermes International
  'Xsm7Xcc4TtVQKdgEs7KBUVMimkWpMhqMwjaJ24G2sdn': ['europe', 'LSE'], // RMVx Rightmove
  'XsAUxvbWEvvdgVnXs1LRbk17Bgjfv2Y6cskPTGu6zrU': ['europe', 'LSE'], // RR.GBx Rolls-Royce
  'XsTkvkzwuaCi712NQXeHB2xMQYwVTX8F7bFPVD2ZEcA': ['europe', 'LSE'], // RS1.GBx RS
  'XswGtwn9kLnkHMih5HCmDg1Z2yYEfdP3YbFzwNKNY1Y': ['europe', 'LSE'], // RTOx Rentokil Initial
  'XsAv5TYiejADCrzWF9b6Q3sKb1s93ZsH4c1V1A7Wjk2': ['europe', 'XETRA'], // RWEx RWE Class A
  'XsrXR43rBXVF3iKbS8HUaySjScL4tudbtmkyW4vvTPF': ['europe', 'EPA'], // SAFx Safran
  'XsxogkVSDPuFq7UndyiB5gseSMJktQA2JKevAk6bNAk': ['europe', 'HEL'], // SAMPOx Sampo Class A
  'XsqjAGRW7CfWhG8gRh5z7qmHLfnjbxwZsEC821q2Bqh': ['europe', 'BME'], // SAN.ESx Banco Santander
  'Xs8955XxQAPAY6H1meuDTQeXWGZVcu2iRGMY9fRFppP': ['europe', 'EPA'], // SAN.FRx Sanofi
  'XsPk9EwjFtnjhsqjwLpEw3igFjtoTGciePmo5JoxMgJ': ['europe', 'XETRA'], // SAPx SAP
  'Xsy7nzWTjrfA9NBHBBPL6Hs3mQfKWXX6fk2mUPQEjpR': ['europe', 'LSE'], // SBRYx Sainsbury
  'Xsb8yBrDit2zkPSgWQtddBZPJz5Mzi4fWqjd1k6Vhq5': ['europe', 'LSE'], // SCT.GBx Softcat
  'XsnVJZpyWBoxhzVAqNgXdaqDuyBCUffdoPrUgrfaT9S': ['europe', 'LSE'], // SGE.GBx Sage
  'XswnXbpoUmw671Qwf5H2231rHdJXBQEz5GrQqVsPzVS': ['europe', 'EPA'], // SGOx Compagnie de Saint-Gobain
  'XsZY1Ta5ubY2ohQT94HNDNADiHUvyeSQX1RkTV8omx8': ['europe', 'LSE'], // SHELx Shell
  'Xsfajego8zcJJb8hW6UEKEGKajpgfSiAGgviXdqmxSn': ['europe', 'XETRA'], // SHLx Siemens Healthineers
  'XsVBR2tUvSevnDpwctEEGbnLD1XuXFEkCHDzqAL5dBE': ['europe', 'XETRA'], // SIEx Siemens
  'XspAgeHZ7DAtDP9Y3t56sTpuhCFY1GafqstYjcu13f7': ['europe', 'LSE'], // SMIN.GBx Smiths
  'XsWYNagePVR7FDVei6E5xirRMKnRCxhUvKzDYwVzPzM': ['europe', 'LSE'], // SN.GBx Smith & Nephew
  'XsiMJ43LZ4dLS1G6SSdeW7aDQnoECuKBQkobnheRrdV': ['europe', 'LSE'], // SPX.GBx Spirax
  'XsMDVr6KCH4EFoBnwPFUibztsVeNWLZHjaLkJrMpt3Y': ['europe', 'BIT'], // SRG.ITx Snam
  'XshHCWPTRVkNuNc7bqfdw9PzBZzrted9u8YQwdkw49e': ['europe', 'LSE'], // SSEx SSE
  'Xs48goZtbChFs5wZtcypPZQHh9WmTRqzkqante4qSB5': ['europe', 'LSE'], // STANx Standard Chartered
  'XsfTAA7bScmYWJS3eCJ7exrDqUNtD9TjtZkKXWWSyZK': ['europe', 'LSE'], // STJ.GBx St. James's Place
  'XsWFsv79eytB6eVGK97kSKSrTuWzcpDnTibn9H8N9Fb': ['europe', 'BIT'], // STMMIx STMicroelectronics
  'XsnThvBoftiwiVhQyD4Lh6kS5AjoLLPSzSKjJU8Nx9d': ['europe', 'EPA'], // SU.FRx Schneider Electric
  'Xs1V7BHojsDUQiNhsSm8TKpEyYrmox2gCzFUJ7b4t4q': ['europe', 'LSE'], // SVTx Severn Trent
  'XsBDbxRzdmvAxVQjPwxw3BmfFK1LomaWrWFtfhNFs5o': ['europe', 'XETRA'], // SY1x Symrise
  'XsreDw9sQZQzvMUbgAkdGvk9JD1A4q8Sbfb1pq8Zxcr': ['europe', 'LSE'], // TCAPx TP Icap
  'Xszk5DEpbPsFaqHJKR7ScBye5HwxxyxV9kmmVUvhTmD': ['europe', 'BME'], // TEFx TelefÃ³nica
  'XsUShG8vjDVvpduyiY3jDbVif8ivGeAu3dB6RtmXJZ3': ['europe', 'BME'], // TEFx Telefonica
  'XsufpvQoakVbm1ZNJEQzsw8uoSJvmC1b5S1ddysxbEH': ['europe', 'BIT'], // TRN.ITx Terna
  'XsuvquK96tF2uby3f6KaTCcAVTZtv6MUkdbzhPYQ1Zr': ['europe', 'LSE'], // TSCO.GBx Tesco
  'XscDu6syCEq5cJ3mYL9hUMUct7YsWjmy8nddGNXmVtS': ['europe', 'EPA'], // TTEx TotalEnergies
  'XsJAv8xheV7udiAeM8DNduVAe4bg1s1SLp3uzJsCCvG': ['europe', 'LSE'], // TW.GBx Taylor Wimpey
  'XswnUJwf8urHMQ9qBJdtjwz95MkKZB3cBancY6JoXVZ': ['europe', 'EBR'], // UCB.BEx UCB
  'XsoXAufDfjU96wcWwS5oRsdz7rfpBPgC1wiuEcLjNVY': ['europe', 'BIT'], // UCGx UniCredit
  'XsNrNxXBab5oRAUnN9u2YzJzhJjLCo6YeJVcCEttL7V': ['europe', 'LSE'], // ULVRx Unilever
  'XsmGK6MDigvFPVnWoPVXf1oABuz5V5HjSHdS5BCtmmo': ['europe', 'AMS'], // UMGx Universal Music
  'XsSZEaqC9B6ac1aAYnNSXWUS1moV2MCYQMTFo6Cv7s9': ['europe', 'LSE'], // UU.GBx United Utilities
  'XsXz8umAQbhjWtBfKy6Ci1sDbPdgaaxtp55VkSy7p81': ['europe', 'EPA'], // VIEx Veolia Environnement
  'XsjE52BSDy41aqcfSaAy7Cy6dgqvmdpJY1cBgLVtdFh': ['europe', 'XETRA'], // VNAx Vonovia
  'XsPfiLnSyYwDLytKxdp5N8PsEPV3jV6GCPuhacgz5it': ['europe', 'LSE'], // VODx Vodafone
  'XsLuVRftATQL3DgdBDYLqTAym468XKgrn27KUQdjbwT': ['europe', 'XETRA'], // VOW3x Volkswagen
  'XsGWxUfzgE1Qq7eXjpeQwHC2TsgKzTXo5tXcsg9KRRd': ['europe', 'LSE'], // WEIRx Weir
  'Xs2ZYqqYG6xgBsRBw8Rhn9rCVggLitQMnW8KFKgxAVB': ['europe', 'LSE'], // WPPx WPP
  'XsPrcE2hM5cZP97YfxxEbtwHSyFGNtA8QmDCoiYsBNL': ['europe', 'LSE'], // WTBx Whitbread
  'Xs3Ua6kidjrV2EApMQMhNVnMfaumDXY7ZGWxwKfVtyP': ['europe', 'XETRA'], // ZAL.DEx Zalando
  // korea (12)
  'XsZDYcASzCQ9UUna6n3oW1MeBzTi1a3ipbpfTvgrLN5': ['korea', 'KRX'], // HANMSx HANMI Semiconductor
  'XsGRbpuKki75GEyxBqoNP9GFvmKFn2j6Mb9xkcHjxk9': ['korea', 'KRX'], // HANWHAx Hanwha Systems
  'XsUBu1GmKi1AsgiPwpQycFxj7kp6icuYdKvt78eb8s9': ['korea', 'KRX'], // HDKSOx HD Korea Shipbuilding & Offshore Engineering
  'XsGhA8cZPSQ1Nes7J3AQ3Nc73V1HLbM9itCqNaEQaEM': ['korea', 'KRX'], // HYUNDx Hyundai Motor
  'XskVEjTNVfVkLtc1bFoU3Rm5o6WzDL1aXVBBHtrpNBg': ['korea', 'KRX'], // KAKAOx Kakao
  'XsSbxqTsUCvprWqGXYLWFU3szkzxtxjQ6ZMQHtPuCuP': ['korea', 'KRX'], // LGCHEx LG Chem
  'XsgTt83DedxHPTkpUkdrtiUfBSKpE7bos7HJ4MUheGS': ['korea', 'KRX'], // LGELCx LG Electronics
  'XsKzWDL1tVu3gBUXiZsoNFzGqArHwRetVXsGAtFuY5C': ['korea', 'KRX'], // LGESLx LG Energy Solution
  'XsjgVL8nmjSwphWtAUkP1AVSK39MUKfXiLaLzDwSvMU': ['korea', 'KRX'], // NAVERx NAVER
  'Xs7FC6ZforDnjtPnUYmFPVnZBPMa9vp1MjKxjvXGt1X': ['korea', 'KRX'], // SKINCx SK
  'XsNhWNEwbypfE8kALgYXHpaxcHCv5Xw2s4UrB93rDgG': ['korea', 'KRX'], // SMEMCx Samsung Electro-Mechanics
  'Xsz3VwF4E9j8WsmQpmiPTfu6abtVw7iAmZm8nVrEWGr': ['korea', 'KRX'], // SMSNGx Samsung Electronics
};

export function listingMarket(mint: string): ListingMarket {
  return NON_US_LISTINGS[mint]?.[0] ?? 'us';
}

export function listingExchange(mint: string): ListingExchange | null {
  return NON_US_LISTINGS[mint]?.[1] ?? null;
}

export const MARKET_LABEL: Record<ListingMarket, string> = {
  us: 'US',
  hkex: 'HKEX',
  europe: 'Europe',
  korea: 'Korea',
};

export const EXCHANGE_LABEL: Record<ListingExchange, string> = {
  HKEX: 'HKEX',
  LSE: 'LSE',
  XETRA: 'Xetra',
  EPA: 'Euronext Paris',
  AMS: 'Euronext Amsterdam',
  EBR: 'Euronext Brussels',
  ELI: 'Euronext Lisbon',
  ISE: 'Euronext Dublin',
  BIT: 'Borsa Italiana',
  BME: 'BME Madrid',
  HEL: 'Nasdaq Helsinki',
  VIE: 'Vienna',
  KRX: 'KRX',
};

/** Parse ?exchange= / ?market= (case-insensitive, with common aliases). */
export function parseMarketParam(raw: string | null | undefined): ListingMarket | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase().replace(/[\s_-]+/g, '');
  if (['hkex', 'hk', 'hongkong', 'xhkg'].includes(v)) return 'hkex';
  if (['us', 'usa', 'nyse', 'nasdaq'].includes(v)) return 'us';
  if (['europe', 'eu', 'emea', 'lse', 'uk', 'xetra', 'euronext'].includes(v)) return 'europe';
  if (['korea', 'kr', 'krx', 'apac', 'asia'].includes(v)) return 'korea';
  return null;
}
