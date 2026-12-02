import type { ListingVenue, StockToken } from './tokens';

/** Official Securitize Stocks trading venue (per-asset pages). */
export const SECURITIZE_TRADE_BASE = 'https://stocks.securitize.io/asset';

export const SECURITIZE_STRUCTURE = 'Security entitlement · KYC';

/** Underlyings with no reliable public cash-market chart (e.g. private SpaceX). */
export const SECURITIZE_UNLISTED = new Set<string>(['SPCX']);

export type SecuritizeInstrument = 'CET' | 'IST';

export type SecuritizeToken = StockToken & {
  instrument: SecuritizeInstrument;
  isin?: string;
  icon?: string;
};

/**
 * Verified Securitize Stocks on Solana.
 * Source: official public feed https://public-feed.securitize.io/asset-info?symbol=
 * (Solana TokenAddress, InstrumentType CET or IST). Each mint was confirmed
 * on-chain via Helius DAS getAsset: account exists, Token-2022, metadata symbol matches.
 * Catalog pages: https://stocks.securitize.io/asset/{SYMBOL}
 */
export const SECURITIZE_TOKENS: SecuritizeToken[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', mint: '3J7XcwApkHKUKnNL6bbrA5pmFhCKZ3RB9VG63aAukBzD', provider: 'Securitize', company: 'AAPL', instrument: 'CET', isin: 'US0378331005', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/e1fd7e2d-0936-4a53-8ad0-6c4e6a8080a4/1bb255bb-462f-429b-9c69-eff18a9a5486-token-icon' },
  { symbol: 'ADI', name: 'Analog Devices Inc', mint: 'tdd5eBG2wKSWXju88yTUXtsm2ige1XZD2fAvXmQue9s', provider: 'Securitize', company: 'ADI', instrument: 'CET', isin: 'US0326541051', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/d3c120b2-554b-46e1-b834-ac75496c65dd/7fa9782a-3baf-4ef9-ab44-0d522c64d5c4-token-icon' },
  { symbol: 'AMC', name: 'AMC Entertainment Holdings Inc', mint: '3z2WmGGtCxZQmfbUyRpuqAPv1WZrr3oZcACEroLWcPro', provider: 'Securitize', company: 'AMC', instrument: 'CET', isin: 'US00165C3025', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/dedf3829-069a-4605-b797-c73afff2b001/90d13dad-fcbe-4657-8fa1-97215aa980a7-token-icon' },
  { symbol: 'AMGN', name: 'Amgen Inc.', mint: '9phWQA5So1J7RdUpbA5octRMDfrj8nEmLs4qG1XqqkVF', provider: 'Securitize', company: 'AMGN', instrument: 'CET', isin: 'US0311621009', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/c2e90943-ba96-4464-8014-b8af80ee4bfa/1c643c30-daf1-4f40-9b55-8a9c9317be47-token-icon' },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', mint: '8kVtvtb8cj512xeweEchkNVUccvcXq2Yo7CvDPZpytBP', provider: 'Securitize', company: 'AMZN', instrument: 'CET', isin: 'US0231351067', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/7ab95b91-5ed3-413d-9318-aa2a638539ed/354290f6-a021-48d8-a65e-443adce754d1-token-icon' },
  { symbol: 'ANET', name: 'Arista Networks, Inc.', mint: 'FNBmMpbCjBAK5GvztsQ3U6sZJAkB2icdoN4Lc5UsxkMF', provider: 'Securitize', company: 'ANET', instrument: 'CET', isin: 'US0404132054', icon: 'https://metadata.securitize.io/anet.png' },
  { symbol: 'ANT', name: 'Anthropic', mint: 'FfuNRU78DTyqHKw2FiSeKhTZgiX4Utg2mc3Tf7NzYAuT', provider: 'Securitize', company: 'ANT', instrument: 'CET', isin: 'US03703U1079', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/0ad78479-08a7-4c6e-b393-c6c02fd11040/862be757-8e0f-4275-922d-a3fea937900f-token-icon' },
  { symbol: 'CIEN', name: 'Ciena Corporation', mint: '6SNhDpgxyowEgcLmEiMqbKjb7wp3ftjHQnEXVjxbv2Fv', provider: 'Securitize', company: 'CIEN', instrument: 'CET', isin: 'US1717793095', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/bcfbad64-e937-4b46-a690-58492fce3044/047b5223-22f6-487e-a44b-68ae48aee7e4-token-icon' },
  { symbol: 'COHR', name: 'Coherent Corp', mint: 'H6QgE28sRA63bR7FHKMpXYBppnot2TcdiC7fQ1bv3Q66', provider: 'Securitize', company: 'COHR', instrument: 'CET', isin: 'US19247G1076', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/f302361b-1df0-4918-b5e1-8b0ff0c9d04c/134aece5-8c74-47ef-8fd8-65c66a30e6bc-token-icon' },
  { symbol: 'COIN', name: 'Coinbase Global, Inc. Class A', mint: 'FYNjFTfigm2qaHcMGEN8LnzMRhPQHa78yCsGmDgmJwKe', provider: 'Securitize', company: 'COIN', instrument: 'CET', isin: 'US19260Q1076', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/657f90a3-cce1-467d-91ff-2efa9cd50c61/64bd7df6-989e-4c94-a90b-5bacec0827d4-token-icon' },
  { symbol: 'CRCL', name: 'Circle Internet Group, Inc.', mint: '8NxJNxfZKW2ST1ZmNbthRoHbXB9yB4Gi7V7vVV3KH38h', provider: 'Securitize', company: 'CRCL', instrument: 'CET', isin: 'US1725731079', venue: 'NYSE', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/61c520c9-c9f8-43e0-b67b-a4e1884d4ca5/557520e1-0244-45ed-b3b5-401f5d7d28f0-token-icon' },
  { symbol: 'CRM', name: 'Salesforce Inc.', mint: 'GfvKw5T8ToyLX6fhubTAwP5cmtfEq5o5ZmGw7TQAptfX', provider: 'Securitize', company: 'CRM', instrument: 'CET', isin: 'US79466L3024', icon: 'https://metadata.securitize.io/crm.png' },
  { symbol: 'CURR', name: 'CURRENC Group Inc.', mint: 'Db7QEHL5keqhukiPFXo2zw6LXnkkyvToTBazge4aUZbG', provider: 'Securitize', company: 'CURR', instrument: 'IST', isin: 'KYG478621009', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/677b6d92-b426-4b17-8bb1-35c4fe3c5f98/e706f818-0c58-4845-8f9e-63355e4c9c73-token-icon' },
  { symbol: 'CVX', name: 'Chevron Corp.', mint: '5xUgByiwWijBjH6HE1nXSBZHYHVoiuwypZZ5GjWB4gzp', provider: 'Securitize', company: 'CVX', instrument: 'CET', isin: 'US1667641005', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/437c7b64-8afc-40d3-9662-ad1955d9c73c/463dabef-b400-4d25-a6f9-4aa0dd04623e-token-icon' },
  { symbol: 'DDOG', name: 'Datadog Inc', mint: '7EhMwKS3sfpQ1TLsVHRgr5Xn2ohrsEcpuSd9ViXZ81je', provider: 'Securitize', company: 'DDOG', instrument: 'CET', isin: 'US23804L1035', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/4e363a31-1101-4181-baab-8397c51286cb/90bdbb53-f877-468c-928b-c3f1fcdf9859-token-icon' },
  { symbol: 'DIS', name: 'The Walt Disney Co.', mint: '4EghoRbNWE7YXvXCGz65UkmHEiE3A2DrTMxHBhS7dgqQ', provider: 'Securitize', company: 'DIS', instrument: 'CET', isin: 'US2546871060', icon: 'https://metadata.securitize.io/dis.png' },
  { symbol: 'EBAY', name: 'eBay Inc', mint: 'Fs7UVtiAkTaVGX7CXdGuZ82mGmnFFREywzktf6YMbZsZ', provider: 'Securitize', company: 'EBAY', instrument: 'CET', isin: 'US2786421030', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/cc251486-e8d9-4500-a64f-2756ac0cbc19/d9c54525-f5b2-4f44-a2d2-373cdc9d3303-token-icon' },
  { symbol: 'FCX', name: 'Freeport-McMoRan Inc', mint: '2axvNupScSGN9DsX51uekTZ43XsLsMRAEvAmkoGuaBvJ', provider: 'Securitize', company: 'FCX', instrument: 'CET', isin: 'US35671D8570', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/b9f84372-a92a-412e-8508-0783b48e7180/f80cafdd-7f89-4151-b381-983580b39b17-token-icon' },
  { symbol: 'FLEX', name: 'Flex Ltd.', mint: '4qrhq7MxL81r9khzFF8gu7YnUsh15qnMgLCq9UL8Vwgx', provider: 'Securitize', company: 'FLEX', instrument: 'CET', isin: 'SG9999000020', icon: 'https://metadata.securitize.io/flex.png' },
  { symbol: 'FOXA', name: 'Fox Corp Class A', mint: '9FgJRaF49N6SfWNGqFqidTC674PepP31mMgqGEkEULZe', provider: 'Securitize', company: 'FOXA', instrument: 'CET', isin: 'US35137L1052', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/60092e48-dee6-43f6-b74a-731f36388de9/18bab1b7-0cb6-4cfc-bc39-baa75f3e9699-token-icon' },
  { symbol: 'GME', name: 'GameStop Corp.', mint: '5nD5HtBhYFNFnUTNNhmMe5Sa8onY5mi4fhdk5kJLKBe4', provider: 'Securitize', company: 'GME', instrument: 'CET', isin: 'US36467W1099', icon: 'https://metadata.securitize.io/gme.png' },
  { symbol: 'GOOGL', name: 'Alphabet Inc. Class A', mint: '2qXFRgxeYUkc19JBAzRvZZReAhVTWFd31m9qM2C3a2GK', provider: 'Securitize', company: 'GOOGL', instrument: 'CET', isin: 'US02079K3059', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/72a173f2-5661-415a-a40d-97aa60feaf1d/6f7f25ad-41a0-4a93-b7bf-56e748e98e93-token-icon' },
  { symbol: 'HOOD', name: 'Robinhood Markets, Inc. Class A', mint: '84dnHE3XByLJNxS2vnKNKgRg8DNtZakyJjZF8PXsmJdJ', provider: 'Securitize', company: 'HOOD', instrument: 'CET', isin: 'US7707001027', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/eb70794c-9f5c-4d89-9c61-f890dfce5b0a/263c1638-3a97-43bb-a4ec-f7b10b08cb4e-token-icon' },
  { symbol: 'HPE', name: 'Hewlett Packard Enterprise Co', mint: 'EsCuUggY4LH71E8vs9j8iYhA73QsdjVH3QaN2DcyhhY2', provider: 'Securitize', company: 'HPE', instrument: 'CET', isin: 'US42824C1099', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/5706ab66-d60e-4717-9dcb-22f667fce765/c44d25f4-5994-4dcf-b7d0-6fc4238f1992-token-icon' },
  { symbol: 'JNJ', name: 'Johnson & Johnson', mint: '52XHJ8TtZcRRJAKeoyh2DDNyPYSZEJ5uPd3sWbEAwb6L', provider: 'Securitize', company: 'JNJ', instrument: 'CET', isin: 'US4781601046', icon: 'https://metadata.securitize.io/jnj.png' },
  { symbol: 'KLAC', name: 'KLA Corp', mint: '74sS54qo2XoG3r9aee46WzfpXqsK8RYr5M5vU9S1rcSQ', provider: 'Securitize', company: 'KLAC', instrument: 'CET', isin: 'US4824801009', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/4536c711-fd1b-4993-bf1b-cee05ec5acc1/15932f99-5dd7-4a0f-b08e-414fa75091e6-token-icon' },
  { symbol: 'LIN', name: 'Linde plc', mint: '4MNsotr7LAdrpZX7AhURLUJ3g7Jja1NLUap2iqEgCdmp', provider: 'Securitize', company: 'LIN', instrument: 'CET', isin: 'IE000S9YS762', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/2628bfdc-bb34-4134-b9e6-8bb849fc96ef/430aae8d-0fb6-41e8-a971-632c9ea2e141-token-icon' },
  { symbol: 'LITE', name: 'Lumentum Holdings Inc.', mint: 'AnWcTjtrjzGmVUNJGgF1p5wkN2U3G5jvxGqbsGgKsVws', provider: 'Securitize', company: 'LITE', instrument: 'CET', isin: 'US55024U1097', icon: 'https://metadata.securitize.io/lite.png' },
  { symbol: 'LLY', name: 'Eli Lilly and Company', mint: 'En4ijmBmjn7Kt48CkshnaHLWbSDdXwW2vJJkNtTcyAqR', provider: 'Securitize', company: 'LLY', instrument: 'CET', isin: 'US5324571083', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/e26d9a9a-4673-42ab-9257-ab440c48fce3/17cbe4bf-200d-4c87-aeef-890f07a08dd2-token-icon' },
  { symbol: 'LMT', name: 'Lockheed Martin Corporation', mint: '5PKKGgk4D24qEVbLTrkMtsV182UgK9UNfEDJCwLYRJPw', provider: 'Securitize', company: 'LMT', instrument: 'CET', isin: 'US5398301094', icon: 'https://metadata.securitize.io/lmt.png' },
  { symbol: 'META', name: 'Meta Platforms, Inc. Class A', mint: '3jVWyof7Ks14Kpd4GmKk6c8ktErxPMEwD9XR2VfJKeu1', provider: 'Securitize', company: 'META', instrument: 'CET', isin: 'US30303M1027', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/315f8ad1-3918-415b-9a53-3c951f336ad0/62e597a0-47be-4ff0-af8c-822ed957183b-token-icon' },
  { symbol: 'MO', name: 'Altria Group Inc', mint: 'J34dWMwNUa4oTHe7bLDNWzA8iJNM6Zgv4eLrUnLv7bch', provider: 'Securitize', company: 'MO', instrument: 'CET', isin: 'US02209S1033', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/c19460b9-6507-457e-b060-ffe5e9624174/799a270e-5174-4ba8-aa45-e7239d912289-token-icon' },
  { symbol: 'MRK', name: 'Merck & Co. Inc.', mint: 'Adw1KvDFeAFN63R1gWnT6rYqmoqqXoWJA5RozLpzn5iT', provider: 'Securitize', company: 'MRK', instrument: 'CET', isin: 'US58933Y1055', icon: 'https://metadata.securitize.io/mrk.png' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', mint: '6V4gLu7aC63e6CTEJXu71wtx5FMrZ3FQoST7UXXqgPuQ', provider: 'Securitize', company: 'MSFT', instrument: 'CET', isin: 'US5949181045', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/c35245e2-7d94-4bc1-948b-bac09763e4aa/9d12d26c-d30f-487e-8cdb-9ade28771f68-token-icon' },
  { symbol: 'MSTR', name: 'Strategy Inc', mint: '4V3ZstipcG21LbEB5usTx4VcJGjcsxKnrExPK1QwaJC1', provider: 'Securitize', company: 'MSTR', instrument: 'CET', isin: 'US5949724083', venue: 'NASDAQ', icon: 'https://metadata.securitize.io/mstr.png' },
  { symbol: 'NFLX', name: 'Netflix, Inc.', mint: '3i57nfnGeTccVgPfNG2PGAkdH7Mfs81mG2CwijtBTbcX', provider: 'Securitize', company: 'NFLX', instrument: 'CET', isin: 'US64110L1061', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/a24c0870-fc44-4b2e-8c0b-7feacf77876e/32ed74c9-a38c-4eb4-9054-ce83c51f2956-token-icon' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', mint: '6yqHep7MGiy3tTkQv54BkjiATGdVszWZCp36j1VPCsF3', provider: 'Securitize', company: 'NVDA', instrument: 'CET', isin: 'US67066G1040', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/d4f76d9f-4ae7-4330-a8fc-6cd359cbdab2/c191b458-2beb-43d4-996a-df8b5ed978c8-token-icon' },
  { symbol: 'PANW', name: 'Palo Alto Networks Inc.', mint: 'G6uHykGu3BMox6GKnZoWY5sJVWkhHeXmEk17C2d3qpYK', provider: 'Securitize', company: 'PANW', instrument: 'CET', isin: 'US6974351057', icon: 'https://metadata.securitize.io/panw.png' },
  { symbol: 'PEP', name: 'PepsiCo Inc', mint: '6BmJdn5kyBt4nwvvnZiNP66hyYndVj9ajGhtenmC419f', provider: 'Securitize', company: 'PEP', instrument: 'CET', isin: 'US7134481081', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/811b9ee6-f1f8-4b08-95b2-8063cefaf74b/fee99876-b2be-4d32-9ed2-7bb1018d547c-token-icon' },
  { symbol: 'PLTR', name: 'Palantir Technologies Inc.', mint: 'hRhNSeHmMDuUntu44WSu5D25gy8R35ctw3UG3HeCHKi', provider: 'Securitize', company: 'PLTR', instrument: 'CET', isin: 'US69608A1088', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/6e6774bf-e873-4056-b7e4-cf80c5534023/ae95e32e-ca50-4943-84a9-861610c03ebb-token-icon' },
  { symbol: 'RDDT', name: 'Reddit Inc', mint: 'Cuk4Ra3aXsQFZNRNJEp9MoLA2zcmr47t6gWzsnGmHHjx', provider: 'Securitize', company: 'RDDT', instrument: 'CET', isin: 'US75734B1008', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/78098e51-632a-4053-b7d7-4c211ea3e2eb/23d7f71b-1f07-4b58-a66d-0602271e33a1-token-icon' },
  { symbol: 'SECZ', name: 'Securitize Corp.', mint: '5VzwKkvynPJzcgwhBe7ESEyNgqMbo15yBu7Sehssd9ED', provider: 'Securitize', company: 'SECZ', instrument: 'IST', isin: 'US81517B1017', venue: 'NYSE', icon: 'https://metadata.securitize.io/secz_logo.png' },
  { symbol: 'SPCX', name: 'Space Exploration Technologies Corp. Class A', mint: 'CkZoZ5vu2uuayHzJgavBjARyEeGrTMWMmbbt867jAFrj', provider: 'Securitize', company: 'SPCX', instrument: 'CET', isin: 'US84615Q1031', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/c8722b8b-2865-4281-b0a1-57796b64fe45/a4522750-cb49-4077-8644-fd64dd2cb591-token-icon' },
  { symbol: 'STX', name: 'Seagate Technology Holdings plc', mint: 'BtCFjWZMRFq3Uq5BSfAnAz7U54H3RLuiR5NHc8BwKnwU', provider: 'Securitize', company: 'STX', instrument: 'CET', isin: 'IE00BKVD2N49', icon: 'https://metadata.securitize.io/stx.png' },
  { symbol: 'TER', name: 'Teradyne, Inc.', mint: '7yhe34eAovz85xxRPsc4zXE3iimqJEaC9Ta5F4kuJqKQ', provider: 'Securitize', company: 'TER', instrument: 'CET', isin: 'US8807701029', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/d3e6c505-9856-4cd8-b48e-9bb070e7cc0c/4b922092-2ad1-42e3-8401-d9ca8456839b-token-icon' },
  { symbol: 'TSLA', name: 'Tesla, Inc.', mint: 'HMgreFGFGZswE8L2zF2hNeWaSunwFAV93gWiTB9tjFUv', provider: 'Securitize', company: 'TSLA', instrument: 'CET', isin: 'US88160R1014', venue: 'NASDAQ', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/e72d0c25-645c-480a-97f0-9dee59776555/ff245488-8ee8-4295-9802-9c063f95adfb-token-icon' },
  { symbol: 'TTWO', name: 'TAKE-TWO INTERACTIVE SOFTWARE', mint: 'kWxJ1xp3Y5VxTsLbHkfzKgKBP6dspNTAbB2rxsffC81', provider: 'Securitize', company: 'TTWO', instrument: 'CET', isin: 'US8740541094', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/b136a1f3-47ec-4f3e-a5d6-f7af0a3ff9be/676628c2-de0c-4c37-bbe9-3466585229b9-token-icon' },
  { symbol: 'TXN', name: 'Texas Instruments Inc.', mint: '8CrjmtsiDPvNW6ETBAKXq75gVa97hU7RNcM99WtGCHPF', provider: 'Securitize', company: 'TXN', instrument: 'CET', isin: 'US8825081040', icon: 'https://metadata.securitize.io/txn.png' },
  { symbol: 'UBER', name: 'Uber Technologies Inc.', mint: 'HhQn6FQqJfJyzwPEF7ySpm8RhLtgYU6c7UmjLdetKF11', provider: 'Securitize', company: 'UBER', instrument: 'CET', isin: 'US90353T1007', icon: 'https://metadata.securitize.io/uber.png' },
  { symbol: 'V', name: 'Visa Inc.', mint: 'DD6c1embbDZmSKJveie5xfRVRcd5hSNyN6AmFxe5csLb', provider: 'Securitize', company: 'V', instrument: 'CET', isin: 'US92826C8394', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/0e2dcafc-06fb-4fcb-a26e-2a04b584bd17/fadd0a5f-7ad7-4be1-b8ec-04a47849a4be-token-icon' },
  { symbol: 'VRT', name: 'Vertiv Holdings Co', mint: 'DbgvymMzcdmsD4zRh9rBavZ2NXTcJxYAvpZixXxmxvst', provider: 'Securitize', company: 'VRT', instrument: 'CET', isin: 'US92537N1081', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/612be0a5-056c-4cd1-b270-1065585242cf/4424dea9-6de3-4062-97c2-b5b00f83f511-token-icon' },
  { symbol: 'VST', name: 'Vistra Corp', mint: 'o4zMMd2SmsCnJr5EUCFG1CNmNPRRbM81gtjmTjKy5et', provider: 'Securitize', company: 'VST', instrument: 'CET', isin: 'US92840M1027', icon: 'https://s3.us-east-2.amazonaws.com/securitize-public-files/perm/f7e073be-1192-4f87-809f-9b3957dccd05/947863a3-5a9a-48c6-8af4-dd5a4cf66f77-token-icon' },
  { symbol: 'XOM', name: 'Exxon Mobil Corp.', mint: 'AqBrzYV2n582e2nSZvn2fQf8c9ut6TaoNGSonQi5PcAo', provider: 'Securitize', company: 'XOM', instrument: 'CET', isin: 'US30233Q1085', icon: 'https://metadata.securitize.io/xom.png' },
];

export const SECURITIZE_BY_MINT = new Map(SECURITIZE_TOKENS.map((t) => [t.mint, t]));

export function isSecuritizeToken(token: { provider?: string; mint?: string }): boolean {
  if (token.provider === 'Securitize') return true;
  return Boolean(token.mint && SECURITIZE_BY_MINT.has(token.mint));
}

export function getSecuritizeTradeUrl(token: { symbol: string; provider?: string }): string | null {
  if (token.provider && token.provider !== 'Securitize') return null;
  return `${SECURITIZE_TRADE_BASE}/${encodeURIComponent(token.symbol)}`;
}

export function securitizeHasPublicChart(underlying: string): boolean {
  return !SECURITIZE_UNLISTED.has(underlying.toUpperCase());
}

