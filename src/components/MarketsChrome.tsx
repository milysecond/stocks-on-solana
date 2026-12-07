import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import ShareButtons from '@/components/ShareButtons';
import { HOLIDAY_NOTE } from '@/lib/markets';

export const marketsPage: CSSProperties = {
  minHeight: '100vh',
  background: '#0a0a0a',
  color: '#e8e8e8',
  fontFamily: 'var(--font-sans), "Space Grotesk", system-ui, sans-serif',
  padding: '48px 24px 80px',
};

export const marketsWrap: CSSProperties = { maxWidth: 1080, margin: '0 auto' };

const brandBar: CSSProperties = {
  height: 3,
  width: '100%',
  marginBottom: 28,
  borderRadius: 2,
  background: 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)',
};

const back: CSSProperties = {
  color: '#555',
  textDecoration: 'none',
  fontSize: 11,
  letterSpacing: 2,
  textTransform: 'uppercase',
};

const h1: CSSProperties = {
  fontSize: 34,
  fontWeight: 800,
  letterSpacing: 0.5,
  marginTop: 24,
  marginBottom: 12,
  background: 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

const lead: CSSProperties = {
  fontSize: 15,
  color: '#888',
  lineHeight: 1.65,
  maxWidth: 680,
  marginBottom: 20,
};

export function MarketsShell({
  title,
  subtitle,
  backHref = '/',
  backLabel = '← Back',
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  backHref?: string;
  backLabel?: string;
  children: ReactNode;
}) {
  return (
    <main style={marketsPage}>
      <div style={marketsWrap}>
        <div style={brandBar} aria-hidden />
        <Link href={backHref} style={back}>
          {backLabel}
        </Link>
        <h1 style={h1}>{title}</h1>
        {subtitle ? <div style={lead}>{subtitle}</div> : <div style={{ marginBottom: 16 }} />}
        <ShareButtons title={title} />
        {children}
        <p
          style={{
            marginTop: 40,
            fontSize: 12,
            color: '#555',
            lineHeight: 1.55,
            maxWidth: 720,
          }}
        >
          {HOLIDAY_NOTE} Hours are shown in each exchange’s local time, plus your local time when it
          differs. Weekend and holiday token premiums are on the{' '}
          <Link href="/premium#sessions" style={{ color: '#ffb000', textDecoration: 'none' }}>
            premium tracker
          </Link>
          . This page is about cash-equity sessions — for Solana trading venues see{' '}
          <Link href="/exchanges" style={{ color: '#ffb000', textDecoration: 'none' }}>
            Exchanges
          </Link>
          .
        </p>
        <footer
          style={{
            marginTop: 40,
            paddingTop: 24,
            borderTop: '1px solid #1a1a1a',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            fontSize: 11,
            letterSpacing: 1,
          }}
        >
          <Link href="/exchanges" style={foot}>Exchanges</Link>
          <Link href="/premium" style={foot}>Premium</Link>
          <Link href="/collateral" style={foot}>Collateral</Link>
          <Link href="/partners" style={foot}>Partners</Link>
          <Link href="/brand" style={foot}>Brand</Link>
        </footer>
      </div>
    </main>
  );
}

const foot: CSSProperties = { color: '#666', textDecoration: 'none' };
