'use client';
import { useMemo, useState } from 'react';
import type { PremiumRow } from '@/lib/premium';

type Key = 'symbol' | 'provider' | 'cgPrice' | 'jupPrice' | 'refPrice' | 'premiumCg' | 'premiumJup';
const th = { textAlign: 'left' as const, fontSize: 10, letterSpacing: 1.5, color: '#888', padding: '10px 12px', borderBottom: '1px solid #1e1e1e', whiteSpace: 'nowrap' as const, cursor: 'pointer' };
const td = { padding: '10px 12px', borderBottom: '1px solid #141414', fontSize: 13, fontVariantNumeric: 'tabular-nums' as const, whiteSpace: 'nowrap' as const };
const usd = (n: number | null) => (n == null ? '—' : `$${n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 4 : 2 })}`);
const pct = (n: number | null) => (n == null ? '—' : `${n > 0 ? '+' : ''}${n.toFixed(2)}%`);
const col = (n: number | null) => (n == null ? '#666' : n > 0.5 ? '#14f195' : n < -0.5 ? '#ff6b6b' : '#ccc');
const time = (s: string | null) => (s ? new Date(s).toISOString().slice(11, 19) + ' UTC' : '—');

export default function PremiumTable({ rows }: { rows: PremiumRow[] }) {
  const [key, setKey] = useState<Key>('premiumJup');
  const [dir, setDir] = useState<1 | -1>(-1);
  const [q, setQ] = useState('');
  const sorted = useMemo(() => {
    const f = rows.filter((r) => !q || (r.symbol + r.name + r.provider).toLowerCase().includes(q.toLowerCase()));
    const isPrem = key === 'premiumJup' || key === 'premiumCg';
    const outlier = (v: unknown) => isPrem && typeof v === 'number' && Math.abs(v) > 25;
    return [...f].sort((a, b) => {
      // Stale prints on thin pools (premiums beyond ±25%) sink to the bottom.
      const ao = outlier(a[key]), bo = outlier(b[key]);
      if (ao !== bo) return ao ? 1 : -1;
      const av = a[key], bv = b[key];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return (typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number)) * dir;
    });
  }, [rows, key, dir, q]);
  const head = (k: Key, label: string) => (
    <th style={th} onClick={() => { if (k === key) setDir((d) => (d === 1 ? -1 : 1)); else { setKey(k); setDir(-1); } }}>
      {label}{k === key ? (dir === 1 ? ' ▲' : ' ▼') : ''}
    </th>
  );
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter token or issuer" style={{ background: '#111', border: '1px solid #222', color: '#e8e8e8', padding: '8px 12px', borderRadius: 6, fontSize: 13, marginBottom: 12, width: 240 }} />
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {head('symbol', 'TOKEN')}{head('provider', 'ISSUER')}{head('cgPrice', 'TOKEN PRICE (CG)')}{head('jupPrice', 'JUPITER PRICE')}
              {head('refPrice', 'SHARE REFERENCE')}{head('premiumCg', 'PREMIUM (CG)')}{head('premiumJup', 'PREMIUM (JUP)')}
              <th style={th}>CG UPDATED</th><th style={th}>REF FETCHED</th><th style={th}>SESSION</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.mint}>
                <td style={td}><a href={`/token/${encodeURIComponent(r.symbol.toLowerCase())}?mint=${r.mint}`} style={{ color: '#ffb000', textDecoration: 'none', fontWeight: 700 }}>{r.symbol}</a></td>
                <td style={{ ...td, color: '#aaa' }}>{r.provider}</td>
                <td style={td}>{usd(r.cgPrice)}</td>
                <td style={td}>{usd(r.jupPrice)}</td>
                <td style={td}>{usd(r.refPrice)}</td>
                <td style={{ ...td, color: col(r.premiumCg), fontWeight: 700 }}>{pct(r.premiumCg)}</td>
                <td style={{ ...td, color: col(r.premiumJup) }}>{pct(r.premiumJup)}</td>
                <td style={{ ...td, color: '#777' }}>{time(r.cgUpdatedAt)}</td>
                <td style={{ ...td, color: '#777' }}>{time(r.refFetchedAt)}</td>
                <td style={{ ...td, color: r.session === 'regular' ? '#14f195' : '#f3d27a' }}>{r.sessionLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
