'use client';

import { usePathname } from 'next/navigation';
import { SITE_URL } from '@/lib/seo';

export const X_SHARE_HANDLE = '@stocksonsolana';

export function tokenShareText(symbol: string, name: string): string {
  return `$${symbol} (${name}) on Solana: price, liquidity and where to trade via ${X_SHARE_HANDLE}`;
}

export function pageShareText(title: string): string {
  const trimmed = title.trim();
  const suffix = `via ${X_SHARE_HANDLE}`;
  if (trimmed.toLowerCase().endsWith(suffix.toLowerCase())) return trimmed;
  return `${trimmed} ${suffix}`;
}

function canonicalUrl(pathname: string): string {
  const path = pathname === '/' ? '' : pathname;
  return `${SITE_URL}${path}`;
}

const xIcon = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const linkedInIcon = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

type ShareButtonsProps = {
  /** Absolute canonical URL. If omitted, uses the site origin plus the current pathname (no query, no preview host). */
  url?: string;
  /** Full X post text. If omitted, `${title} via @stocksonsolana`. */
  text?: string;
  /** Page title used when `text` is not provided. */
  title?: string;
  /** Visual placement: default sits under a page heading; home is a slim bar under the screener header. */
  variant?: 'page' | 'home' | 'inline';
};

export default function ShareButtons({ url, text, title, variant = 'page' }: ShareButtonsProps) {
  const pathname = usePathname();
  const shareUrl = url ?? canonicalUrl(pathname || '/');
  const shareText = text ?? pageShareText(title ?? 'Stocks on Solana');
  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  return (
    <div className={`share-buttons share-buttons--${variant}`} role="group" aria-label="Share this page">
      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        className="share-button"
        aria-label="Share on X"
      >
        {xIcon}
        <span>Share on X</span>
      </a>
      <a
        href={linkedInHref}
        target="_blank"
        rel="noopener noreferrer"
        className="share-button"
        aria-label="Share on LinkedIn"
      >
        {linkedInIcon}
        <span>Share on LinkedIn</span>
      </a>
    </div>
  );
}
