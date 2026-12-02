'use client';

import { useEffect, useState } from 'react';
import {
  formatWindows,
  getMarketStatus,
  viewerHoursLabel,
  type MarketState,
  type StockExchange,
} from '@/lib/markets';

function viewerZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return '';
  }
}

function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

const BADGE: Record<MarketState, { bg: string; fg: string; border: string }> = {
  open: { bg: 'rgba(52, 211, 153, 0.12)', fg: '#34d399', border: 'rgba(52, 211, 153, 0.35)' },
  lunch: { bg: 'rgba(255, 176, 0, 0.12)', fg: '#ffb000', border: 'rgba(255, 176, 0, 0.35)' },
  pre: { bg: 'rgba(147, 197, 253, 0.12)', fg: '#93c5fd', border: 'rgba(147, 197, 253, 0.35)' },
  post: { bg: 'rgba(167, 139, 250, 0.12)', fg: '#c4b5fd', border: 'rgba(167, 139, 250, 0.35)' },
  closed: { bg: 'rgba(80, 80, 80, 0.2)', fg: '#888', border: '#2a2a2a' },
};

export function MarketStatusBadge({ exchange }: { exchange: StockExchange }) {
  const now = useNow();
  const status = getMarketStatus(exchange, now);
  const tone = BADGE[status.state];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: 1,
        textTransform: 'uppercase',
        color: tone.fg,
        background: tone.bg,
        border: `1px solid ${tone.border}`,
        borderRadius: 999,
        padding: '3px 9px',
        fontFamily: 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace',
        whiteSpace: 'nowrap',
      }}
      title={`${exchange.shortName} ${status.label} · ${status.regularLabel} ${exchange.timeZone}`}
    >
      <span
        aria-hidden
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: tone.fg,
          boxShadow: status.state === 'open' ? `0 0 6px ${tone.fg}` : undefined,
        }}
      />
      {status.label}
    </span>
  );
}

export function ExchangeHours({ exchange, compact = false }: { exchange: StockExchange; compact?: boolean }) {
  const now = useNow();
  const [zone, setZone] = useState('');
  useEffect(() => setZone(viewerZone()), []);
  const local = formatWindows((getMarketStatus(exchange, now).hours ?? exchange.hours).regular);
  const viewer = zone ? viewerHoursLabel(exchange, zone, now) : null;
  const tzShort = exchange.timeZone.split('/').pop()?.replace(/_/g, ' ') ?? exchange.timeZone;

  return (
    <div
      style={{
        fontFamily: 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace',
        fontSize: compact ? 12 : 13,
        color: '#ffb000',
        lineHeight: 1.45,
      }}
    >
      <div>
        {local}{' '}
        <span style={{ color: '#666', fontWeight: 500 }}>{tzShort}</span>
      </div>
      {viewer && zone ? (
        <div style={{ color: '#888', fontSize: compact ? 11 : 12, marginTop: 2 }}>
          {viewer} your time
          <span style={{ color: '#555' }}> ({zone.replace(/_/g, ' ')})</span>
        </div>
      ) : null}
    </div>
  );
}

export function ViewerClock() {
  const now = useNow(15_000);
  const [zone, setZone] = useState('');
  useEffect(() => setZone(viewerZone()), []);
  if (!zone) return null;
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  }).format(now);
  return (
    <div
      style={{
        fontFamily: 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace',
        fontSize: 12,
        color: '#888',
      }}
    >
      Your time · {time} · {zone.replace(/_/g, ' ')}
    </div>
  );
}
