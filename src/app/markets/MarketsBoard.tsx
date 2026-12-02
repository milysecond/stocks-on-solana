'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ExchangeHours, MarketStatusBadge, ViewerClock } from '@/components/MarketSession';
import { countryPath, marketPath, type StockExchange } from '@/lib/markets';
import type { CoverageState } from '@/lib/markets-coverage';

export type BoardExchange = StockExchange & {
  coverageState: CoverageState;
  tokenCount: number;
  issuers: string[];
};

export function CoverageChip({
  state,
  tokenCount,
}: {
  state: CoverageState;
  tokenCount: number;
}) {
  const label =
    state === 'coming-soon'
      ? 'Coming soon'
      : state === 'covered'
        ? tokenCount === 1
          ? '1 token'
          : `${tokenCount} tokens`
        : 'None yet';
  const color =
    state === 'covered' ? '#ffb000' : state === 'coming-soon' ? '#93c5fd' : '#666';
  const border =
    state === 'covered'
      ? 'rgba(255,176,0,0.35)'
      : state === 'coming-soon'
        ? 'rgba(147,197,253,0.35)'
        : '#2a2a2a';
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: 1,
        textTransform: 'uppercase',
        color,
        border: `1px solid ${border}`,
        borderRadius: 999,
        padding: '2px 8px',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

export function MarketsBoard({
  groups,
}: {
  groups: { region: string; countries: { code: string; name: string; exchanges: BoardExchange[] }[] }[];
}) {
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <ViewerClock />
      </div>
      {groups.map((group) => (
        <section key={group.region} style={{ marginBottom: 48 }}>
          <h2 style={h2}>{group.region}</h2>
          {group.countries.map((country) => (
            <div key={country.code} style={{ marginBottom: 28 }}>
              <h3 style={h3}>
                <Link href={countryPath(country.code)} style={{ color: 'inherit', textDecoration: 'none' }}>
                  {country.name}
                </Link>
              </h3>
              <div style={grid}>
                {country.exchanges.map((ex) => (
                  <ExchangeCard key={ex.id} exchange={ex} />
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export function ExchangeCard({ exchange: ex }: { exchange: BoardExchange }) {
  return (
    <Link href={marketPath(ex)} style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#e8e8e8', letterSpacing: 0.2 }}>
            {ex.shortName}
          </div>
          <div style={{ fontSize: 12, color: '#777', marginTop: 2 }}>{ex.name}</div>
        </div>
        <MarketStatusBadge exchange={ex} />
      </div>
      <div style={{ marginTop: 12 }}>
        <ExchangeHours exchange={ex} compact />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
        <span style={mic}>{ex.mic}</span>
        <CoverageChip state={ex.coverageState} tokenCount={ex.tokenCount} />
      </div>
    </Link>
  );
}

const h2: CSSProperties = {
  fontSize: 13,
  letterSpacing: 2,
  color: '#ffb000',
  margin: '0 0 16px',
  textTransform: 'uppercase',
};

const h3: CSSProperties = {
  fontSize: 12,
  letterSpacing: 2,
  color: '#888',
  margin: '0 0 12px',
  textTransform: 'uppercase',
};

const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: 12,
};

const card: CSSProperties = {
  display: 'block',
  background: '#111',
  border: '1px solid #1e1e1e',
  borderRadius: 12,
  textDecoration: 'none',
  padding: '16px 16px 14px',
  color: 'inherit',
};

const mic: CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: 1,
  color: '#888',
  fontFamily: 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace',
};
