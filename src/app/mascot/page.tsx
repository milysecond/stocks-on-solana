import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { PageShell, Section, Card } from '@/components/DocShell';
import MascotPalette from '@/components/MascotPalette';

export const metadata: Metadata = {
  title: 'Stonks Raging Bull Mascot',
  description:
    'The Stocks on Solana 3D mascot, the Stonks Raging Bull: hero render, turnaround sheet, running animation (MP4), palette, and downloads.',
  alternates: { canonical: 'https://stocksonsolana.com/mascot' },
  openGraph: {
    title: 'Stonks Raging Bull Mascot | Stocks on Solana',
    description: 'The 3D Stocks on Solana raging bull mascot, with turnaround sheet, running MP4, and downloads.',
    url: 'https://stocksonsolana.com/mascot',
    images: [{ url: 'https://stocksonsolana.com/mascot/stonks-bull-hero-sos.png', width: 1280, height: 720 }],
  },
};

const FILES = [
  {
    label: 'Hero pose',
    href: '/mascot/stonks-bull-hero-sos.png',
    file: 'stonks-bull-hero-sos.png',
    note: 'PNG · 1280×720 · charging pose with gradient Solana bars',
  },
  {
    label: 'Brand bible turnaround sheet',
    href: '/mascot/stonks-bull-turnaround-sheet.png',
    file: 'stonks-bull-turnaround-sheet.png',
    note: 'PNG · 2400×1950 · views, hero pose, rules, and palette',
  },
  {
    label: 'Raw 3D views',
    href: '/mascot/stonks-bull-turnaround-sos.png',
    file: 'stonks-bull-turnaround-sos.png',
    note: 'PNG · 1280×720 · front, charging side, back',
  },
  {
    label: 'Running animation',
    href: '/mascot/stonks-bull-running-sos.mp4',
    file: 'stonks-bull-running-sos.mp4',
    note: 'MP4 · 1920×1080 · 24 fps · H.264',
  },
];

const RULES = [
  'Faceted low-poly matte-satin surface.',
  'Gradient flow #7F47DD rear/tail → #FBAE17 body → #F8F700 head/horns.',
  'Kinked angular horns & kinked tail locked to logo.svg.',
  'Glowing #F8F700 eyes.',
  'Running MP4 drops ground bars for clean motion.',
];

const frame: CSSProperties = {
  background: '#0a0a0a',
  border: '1px solid #1e1e1e',
  borderRadius: 10,
  overflow: 'hidden',
  lineHeight: 0,
};

const caption: CSSProperties = {
  fontSize: 11,
  letterSpacing: 2,
  textTransform: 'uppercase',
  color: '#666',
  margin: '10px 0 0',
  lineHeight: 1.5,
};

const primaryBtn: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '10px 18px',
  borderRadius: 8,
  background: 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)',
  color: '#0a0a0a',
  fontWeight: 700,
  fontSize: 13,
  textDecoration: 'none',
  letterSpacing: 0.5,
};

const ghostBtn: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '10px 18px',
  borderRadius: 8,
  border: '1px solid #2a2a2a',
  color: '#ddd',
  fontSize: 13,
  textDecoration: 'none',
};

export default function MascotPage() {
  return (
    <PageShell
      title="Stonks Raging Bull"
      subtitle="The Stocks on Solana 3D mascot: a faithful 3D evolution of the geometric bull mark, rendered in the brand gradient from violet hindquarters to gold head and horns."
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 36 }}>
        <a href="/mascot/stonks-bull-running-sos.mp4" download style={primaryBtn}>
          Download running MP4
        </a>
        <a href="/mascot/stonks-bull-turnaround-sheet.png" download style={ghostBtn}>
          Download turnaround sheet
        </a>
        <Link href="/brand" style={ghostBtn}>
          Brand guide
        </Link>
      </div>

      <Section title="Hero pose">
        <div style={frame}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascot/stonks-bull-hero-sos.png"
            alt="Stonks Raging Bull 3D hero pose charging over gradient Solana bars"
            width={1280}
            height={720}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
        <p style={caption}>Hero pose · with Solana bars</p>
      </Section>

      <Section title="Running animation">
        <div style={frame}>
          <video
            src="/mascot/stonks-bull-running-sos.mp4"
            poster="/mascot/stonks-bull-hero-sos.png"
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
            aria-label="Stonks Raging Bull running animation"
            style={{ width: '100%', height: 'auto', display: 'block', background: '#0a0a0a' }}
          />
        </div>
        <p style={caption}>Running loop · MP4 · 1920×1080 · 24 fps</p>
        <div style={{ marginTop: 14 }}>
          <a href="/mascot/stonks-bull-running-sos.mp4" download style={ghostBtn}>
            Download MP4
          </a>
        </div>
      </Section>

      <Section title="Brand bible turnaround sheet">
        <a href="/mascot/stonks-bull-turnaround-sheet.png" target="_blank" rel="noopener noreferrer" style={{ ...frame, display: 'block' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascot/stonks-bull-turnaround-sheet.png"
            alt="Stonks Raging Bull brand bible turnaround sheet: front, charging side, back, hero pose, silhouette and material rules, and official palette"
            width={2400}
            height={1950}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </a>
        <p style={caption}>Brand bible · 3D mascot · click to open full size</p>
      </Section>

      <Section title="Raw 3D views">
        <div style={frame}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascot/stonks-bull-turnaround-sos.png"
            alt="Stonks Raging Bull raw 3D views: front, charging side profile, and back"
            width={1280}
            height={720}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
        <p style={caption}>01 · Front &nbsp;·&nbsp; 02 · Side, charging profile &nbsp;·&nbsp; 03 · Back</p>
      </Section>

      <Section title="Official palette">
        <div
          style={{
            height: 6,
            borderRadius: 3,
            marginBottom: 14,
            background: 'linear-gradient(90deg, #7f47dd 0%, #fbae17 50%, #f8f700 100%)',
          }}
          aria-hidden
        />
        <MascotPalette />
        <p style={{ fontSize: 12, color: '#666', marginTop: 12 }}>Click a swatch to copy its hex code.</p>
      </Section>

      <Section title="Silhouette & material rules">
        <Card>
          <ol style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {RULES.map((rule, i) => (
              <li key={rule} style={{ display: 'flex', gap: 12, fontSize: 14, lineHeight: 1.6, color: '#ccc' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono), ui-monospace, monospace',
                    fontSize: 11,
                    color: '#ffb000',
                    paddingTop: 3,
                    minWidth: 20,
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </Card>
      </Section>

      <Section title="Downloads">
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {FILES.map((f) => (
            <li key={f.href}>
              <a
                href={f.href}
                download={f.file}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  background: '#111',
                  border: '1px solid #1e1e1e',
                  borderRadius: 8,
                  textDecoration: 'none',
                  color: '#ddd',
                  fontSize: 13,
                }}
              >
                <span>
                  <strong style={{ color: '#ffb000' }}>{f.label}</strong>
                  <span style={{ color: '#666', marginLeft: 10 }}>{f.note}</span>
                </span>
                <span style={{ color: '#555', fontSize: 11, letterSpacing: 1, whiteSpace: 'nowrap' }}>DOWNLOAD</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <p style={{ fontSize: 13, color: '#555', display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <Link href="/brand" style={{ color: '#ffb000', textDecoration: 'none' }}>
          ← Brand guide
        </Link>
        <Link href="/press" style={{ color: '#ffb000', textDecoration: 'none' }}>
          Press kit
        </Link>
        <Link href="/" style={{ color: '#ffb000', textDecoration: 'none' }}>
          Home
        </Link>
      </p>
    </PageShell>
  );
}
