'use client';

import { useState } from 'react';

const PALETTE = [
  { name: 'Violet', hex: '#7F47DD', use: 'Hindquarters & tail' },
  { name: 'Amber', hex: '#FBAE17', use: 'Mid-body & shoulders' },
  { name: 'Gold', hex: '#F8F700', use: 'Head, horns & eyes' },
  { name: 'Brand amber', hex: '#FFB000', use: 'Solid accent' },
  { name: 'Ink', hex: '#0A0A0A', use: 'Studio void' },
];

export default function MascotPalette() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      window.setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1400);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
        gap: 10,
      }}
    >
      {PALETTE.map((c) => (
        <button
          key={c.hex}
          type="button"
          onClick={() => copy(c.hex)}
          title={`Copy ${c.hex}`}
          aria-label={`Copy ${c.name} ${c.hex}`}
          style={{
            textAlign: 'left',
            padding: 0,
            border: '1px solid #1e1e1e',
            borderRadius: 10,
            overflow: 'hidden',
            background: '#111',
            color: '#e8e8e8',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <div style={{ height: 56, background: c.hex, borderBottom: '1px solid #1e1e1e' }} />
          <div style={{ padding: '10px 12px' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{c.name}</div>
            <div
              style={{
                fontFamily: 'var(--font-mono), ui-monospace, monospace',
                fontSize: 11,
                color: '#ffb000',
                marginTop: 2,
              }}
            >
              {copied === c.hex ? 'Copied!' : c.hex}
            </div>
            <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>{c.use}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
