'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import {
  formatApy,
  formatLtv,
  formatUsd,
  type KaminoReserve,
} from '@/lib/kamino';
import { getTokenPagePath } from '@/lib/tokens';

export type CollateralTokenRef = { symbol: string; name: string; mint: string };

type SortKey = 'symbol' | 'marketName' | 'maxLtv' | 'borrowApy' | 'totalSupplyUsd' | 'totalBorrowUsd';
type SortDir = 'asc' | 'desc';

const NUMERIC = new Set<SortKey>(['maxLtv', 'borrowApy', 'totalSupplyUsd', 'totalBorrowUsd']);

const th: CSSProperties = {
  textAlign: 'left',
  fontSize: 10,
  letterSpacing: 1.5,
  color: '#888',
  fontWeight: 600,
  padding: '10px 12px',
  borderBottom: '1px solid #1e1e1e',
  whiteSpace: 'nowrap',
};
const td: CSSProperties = { padding: '12px', borderBottom: '1px solid #141414', fontSize: 13, verticalAlign: 'middle' };
const right: CSSProperties = { ...td, textAlign: 'right', fontVariantNumeric: 'tabular-nums' };

const sortButton: CSSProperties = {
  appearance: 'none',
  background: 'none',
  border: 0,
  padding: 0,
  margin: 0,
  font: 'inherit',
  letterSpacing: 'inherit',
  fontWeight: 'inherit',
  color: 'inherit',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  width: '100%',
  textAlign: 'inherit',
  borderRadius: 4,
};

function compareRows(a: KaminoReserve, b: KaminoReserve, key: SortKey, dir: SortDir): number {
  if (NUMERIC.has(key)) {
    const av = a[key] as number | null;
    const bv = b[key] as number | null;
    const aMissing = av == null || Number.isNaN(av);
    const bMissing = bv == null || Number.isNaN(bv);
    if (aMissing && bMissing) return 0;
    if (aMissing) return 1;
    if (bMissing) return -1;
    const diff = av - bv;
    return dir === 'asc' ? diff : -diff;
  }
  const av = String(a[key] ?? '');
  const bv = String(b[key] ?? '');
  const cmp = av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' });
  return dir === 'asc' ? cmp : -cmp;
}

function SortHeader({
  label,
  column,
  sortKey,
  sortDir,
  align = 'left',
  onSort,
}: {
  label: string;
  column: SortKey;
  sortKey: SortKey;
  sortDir: SortDir;
  align?: 'left' | 'right';
  onSort: (key: SortKey) => void;
}) {
  const active = sortKey === column;
  const ariaSort = active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
  return (
    <th style={{ ...th, textAlign: align }} aria-sort={ariaSort}>
      <button
        type="button"
        className="collateral-sort-btn"
        onClick={() => onSort(column)}
        style={{ ...sortButton, justifyContent: align === 'right' ? 'flex-end' : 'flex-start' }}
      >
        {label}
        <SortArrow active={active} dir={sortDir} />
      </button>
    </th>
  );
}

function SortArrow({ active, dir }: { active: boolean; dir: SortDir }) {
  const arrow = active ? (dir === 'asc' ? '↑' : '↓') : '↕';
  return (
    <span
      aria-hidden="true"
      style={{
        color: active ? '#ffb000' : '#444',
        fontSize: 11,
        lineHeight: 1,
        fontWeight: 700,
      }}
    >
      {arrow}
    </span>
  );
}

export default function CollateralTable({
  rows,
  tokensByMint,
}: {
  rows: KaminoReserve[];
  tokensByMint: Record<string, CollateralTokenRef>;
}) {
  const [sortKey, setSortKey] = useState<SortKey>('totalSupplyUsd');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => compareRows(a, b, sortKey, sortDir));
  }, [rows, sortKey, sortDir]);

  function onSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortKey(key);
    setSortDir(NUMERIC.has(key) ? 'desc' : 'asc');
  }

  return (
    <div style={{ overflowX: 'auto', border: '1px solid #1e1e1e', borderRadius: 12, background: '#0d0d0d' }}>
      <style>{`
        .collateral-sort-btn:focus-visible {
          outline: 2px solid #ffb000;
          outline-offset: 3px;
        }
      `}</style>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
        <thead>
          <tr>
            <SortHeader label="Asset" column="symbol" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
            <SortHeader label="Market" column="marketName" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
            <SortHeader label="Max LTV" column="maxLtv" sortKey={sortKey} sortDir={sortDir} align="right" onSort={onSort} />
            <SortHeader label="Borrow APY" column="borrowApy" sortKey={sortKey} sortDir={sortDir} align="right" onSort={onSort} />
            <SortHeader label="Supply" column="totalSupplyUsd" sortKey={sortKey} sortDir={sortDir} align="right" onSort={onSort} />
            <SortHeader label="Borrowed" column="totalBorrowUsd" sortKey={sortKey} sortDir={sortDir} align="right" onSort={onSort} />
            <th style={{ ...th, textAlign: 'right' }} />
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <ReserveRow key={`${row.market}-${row.mint}`} row={row} token={tokensByMint[row.mint]} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReserveRow({
  row,
  token,
}: {
  row: KaminoReserve;
  token?: CollateralTokenRef;
}) {
  const href = token ? getTokenPagePath(token) : null;
  const name = token?.name;
  return (
    <tr>
      <td style={td}>
        {href ? (
          <Link href={href} style={{ color: '#e8e8e8', textDecoration: 'none' }}>
            <div style={{ fontWeight: 700, color: '#ffb000' }}>{row.symbol}</div>
            {name ? <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{name}</div> : null}
          </Link>
        ) : (
          <>
            <div style={{ fontWeight: 700 }}>{row.symbol}</div>
            <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>Not in the screener</div>
          </>
        )}
      </td>
      <td style={{ ...td, color: '#aaa' }}>{row.marketName}</td>
      <td style={right}>{formatLtv(row.maxLtv) ?? '—'}</td>
      <td style={right}>{formatApy(row.borrowApy) ?? '—'}</td>
      <td style={right}>{formatUsd(row.totalSupplyUsd) ?? '—'}</td>
      <td style={right}>{formatUsd(row.totalBorrowUsd) ?? '—'}</td>
      <td style={{ ...right, whiteSpace: 'nowrap' }}>
        <a
          href={row.kaminoUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#ffb000', textDecoration: 'none', fontSize: 11, letterSpacing: 1 }}
        >
          KAMINO ↗
        </a>
      </td>
    </tr>
  );
}

