'use client';
import { useEffect, useState } from 'react';

type Row = { usd?: number; usd_market_cap?: number; usd_24h_vol?: number; usd_24h_change?: number; last_updated_at?: number };
type Prem = { premiumCg: number | null; premiumJup: number | null; refPrice: number; sessionLabel: string };
const usd = (n?: number | null) => (n == null ? '—' : `$${n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 4 : 2 })}`);
const big = (n?: number | null) => (n == null ? '—' : `$${Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(n)}`);

export default function CoinGeckoPanel({ mint }: { mint: string }) {
  const [row, setRow] = useState<Row | null | undefined>(undefined);
  const [prem, setPrem] = useState<Prem | null | undefined>(undefined);
  useEffect(() => {
    fetch(`/api/cg/token-price?mints=${mint}`).then((r) => r.json()).then((j) => setRow(j?.data?.[mint] ?? null)).catch(() => setRow(null));
    fetch(`/api/premium?mint=${mint}`).then((r) => r.json()).then((j) => setPrem(j?.data?.rows?.[0] ?? null)).catch(() => setPrem(null));
  }, [mint]);
  const cell = { padding: '6px 0' };
  return (
    <section style={{ maxWidth: 860, margin: '24px auto 0', border: '1px solid #1f1f1f', borderRadius: 8, background: '#111', padding: 16, fontSize: 13, color: '#ccc' }}>
      <h2 style={{ fontSize: 13, letterSpacing: 2, color: '#ffb000', margin: '0 0 10px' }}>COINGECKO</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
        <div style={cell}><div style={{ color: '#666', fontSize: 11 }}>PRICE</div>{row === undefined ? '…' : usd(row?.usd)}</div>
        <div style={cell}><div style={{ color: '#666', fontSize: 11 }}>24H VOLUME</div>{row === undefined ? '…' : big(row?.usd_24h_vol)}</div>
        <div style={cell}><div style={{ color: '#666', fontSize: 11 }}>MARKET CAP</div>{row === undefined ? '…' : big(row?.usd_market_cap)}</div>
        <div style={cell}><div style={{ color: '#666', fontSize: 11 }}>LAST UPDATED</div>{row?.last_updated_at ? new Date(row.last_updated_at * 1000).toISOString().slice(0, 19).replace('T', ' ') + ' UTC' : '—'}</div>
        <div style={cell}>
          <div style={{ color: '#666', fontSize: 11 }}>PREMIUM VS SHARE</div>
          {prem === undefined ? '…' : prem && (prem.premiumCg ?? prem.premiumJup) != null ? (
            (() => {
              const p = (prem.premiumCg ?? prem.premiumJup) as number;
              return (
                <span style={{ color: p > 0.5 ? '#14f195' : p < -0.5 ? '#ff6b6b' : '#ccc', fontWeight: 700 }}>
                  {p > 0 ? '+' : ''}{p.toFixed(2)}%
                </span>
              );
            })()
          ) : '—'}
          {prem && <div style={{ color: '#666', fontSize: 11 }}>vs {usd(prem.refPrice)} · {prem.sessionLabel}</div>}
        </div>
      </div>
      <div style={{ marginTop: 10, fontSize: 11, color: '#777' }}>
        Data by <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener noreferrer" style={{ color: '#8cc63f' }}>Coingecko API</a> · <a href="/premium" style={{ color: '#888' }}>all premiums</a>
      </div>
    </section>
  );
}
