type CreditStripProps = { as?: 'div' | 'footer' };

/** Site-wide attribution strip. Official logos are used unaltered. */
export default function CreditStrip({ as: Tag = 'div' }: CreditStripProps) {
  return (
    <Tag className="site-credits" aria-label="Site credits">
      <a
        href="https://milysec.com"
        target="_blank"
        rel="noopener noreferrer"
        className="site-credit"
        aria-label="Made by Milysec — opens in a new tab"
      >
        Made by Milysec
      </a>
      <a
        href="https://solana.com"
        target="_blank"
        rel="noopener noreferrer"
        className="site-credit"
        aria-label="Powered by Solana — opens in a new tab"
      >
        {/* Official Solana logomark (unaltered). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/solana-logomark.svg" alt="" className="site-credit-mark" height={14} />
        <span>Powered by Solana</span>
      </a>
      <a
        href="https://www.coingecko.com/en/api"
        target="_blank"
        rel="noopener noreferrer"
        className="site-credit"
        aria-label="Data by CoinGecko — opens in a new tab"
      >
        {/* Official CoinGecko symbol (unaltered). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/coingecko-symbol.svg" alt="" className="site-credit-mark" height={14} />
        <span>Data by CoinGecko</span>
      </a>
      <a
        href="https://www.helius.dev"
        target="_blank"
        rel="noopener noreferrer"
        className="site-credit"
        aria-label="Powered by Helius — opens in a new tab"
      >
        <span>Powered by</span>
        {/* Official Helius horizontal wordmark (unaltered). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/helius-horizontal-white.svg"
          alt="Helius"
          className="site-credit-helius"
          height={13}
        />
      </a>
    </Tag>
  );
}
