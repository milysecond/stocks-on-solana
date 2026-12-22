'use client';

// Holiday popup for StocksOnSolana (22 Dec 2026 – 7 Jan 2027).
// Self-contained and independent of ChristmasSnow.tsx: mounted once in
// src/app/layout.tsx. To remove, delete this file and its import + <HolidayPopup />
// line in the layout.
// Auto-cutoff: never shows from Fri 8 Jan 2027 00:00 Melbourne time.

import { useCallback, useEffect, useRef, useState } from 'react';

const CUTOFF_MS = Date.parse('2027-01-08T00:00:00+11:00');
const STORAGE_KEY = 'sos-holidays-2026-dismissed';
const INITIAL_DELAY_MS = 4000;
const AFTER_WELCOME_DELAY_MS = 2000;
const POLL_MS = 300;

function isDismissed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function welcomeVisible() {
  const el = document.querySelector('.welcome-overlay');
  if (!el) return false;
  const cs = window.getComputedStyle(el);
  return cs.display !== 'none' && cs.visibility !== 'hidden';
}

// Other site dialogs (token modal, sign-in) — don't stack on top of those either.
function otherDialogVisible() {
  return !!document.querySelector('.modal-overlay');
}

export default function HolidayPopup() {
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  // Schedule the delayed appearance (client-only, so nothing is in the SSR HTML).
  useEffect(() => {
    if (Date.now() >= CUTOFF_MS || isDismissed()) return;

    let timer: number | undefined;
    let poll: number | undefined;
    let cancelled = false;

    const tryShow = () => {
      if (cancelled) return;
      if (Date.now() >= CUTOFF_MS || isDismissed()) return;
      if (welcomeVisible() || otherDialogVisible()) {
        // Wait until the welcome modal (or another dialog) is gone, then show ~2s later.
        poll = window.setInterval(() => {
          if (cancelled) return;
          if (!welcomeVisible() && !otherDialogVisible()) {
            window.clearInterval(poll);
            poll = undefined;
            timer = window.setTimeout(tryShow, AFTER_WELCOME_DELAY_MS);
          }
        }, POLL_MS);
        return;
      }
      setOpen(true);
    };

    timer = window.setTimeout(tryShow, INITIAL_DELAY_MS);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      if (poll) window.clearInterval(poll);
    };
  }, []);

  const dismiss = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* ignore */
    }
    const prev = prevFocus.current;
    if (prev && typeof prev.focus === 'function') {
      try {
        prev.focus({ preventScroll: true });
      } catch {
        /* ignore */
      }
    }
  }, []);

  // Focus, Escape, and a simple focus trap while open.
  useEffect(() => {
    if (!open) return;
    prevFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        dismiss();
        return;
      }
      if (e.key === 'Tab' && cardRef.current) {
        const focusables = Array.from(
          cardRef.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])'),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div
      className="holiday-popup-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <style>{CSS}</style>
      <div
        ref={cardRef}
        className="holiday-popup-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="holiday-popup-title"
        aria-describedby="holiday-popup-msg"
      >
        <button ref={closeRef} type="button" className="holiday-popup-x" onClick={dismiss} aria-label="Close holiday message">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="holiday-popup-icon" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="44" height="44" fill="none" strokeLinecap="round">
            <defs>
              <linearGradient id="holiday-popup-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#14F195" />
                <stop offset="1" stopColor="#9945FF" />
              </linearGradient>
            </defs>
            <g stroke="url(#holiday-popup-grad)" strokeWidth="2">
              <path d="M24 6v36M8.4 15l31.2 18M8.4 33 39.6 15" />
              <path d="M24 11l-3.5-3M24 11l3.5-3M24 37l-3.5 3M24 37l3.5 3" />
              <path d="M13 17.6l-4.6.4M13 17.6l-.6-4.6M35 30.4l4.6-.4M35 30.4l.6 4.6" />
              <path d="M13 30.4l-4.6-.4M13 30.4l-.6 4.6M35 17.6l4.6.4M35 17.6l-.6-4.6" />
            </g>
            <path d="M41 6l1 2.4 2.4 1-2.4 1L41 12.8l-1-2.4-2.4-1 2.4-1z" fill="#fff4d6" />
            <path d="M7 38l.8 1.8 1.8.8-1.8.8L7 43.2l-.8-1.8-1.8-.8 1.8-.8z" fill="#fff4d6" />
          </svg>
        </div>

        <div className="holiday-popup-eyebrow" id="holiday-popup-title">Happy Holidays</div>
        <p className="holiday-popup-msg" id="holiday-popup-msg">
          We wish you happy holidays from everyone at{' '}
          <a href="https://milysec.com" target="_blank" rel="noopener noreferrer">Milysec</a>.
        </p>

        <button type="button" className="holiday-popup-btn" onClick={dismiss}>
          Close
        </button>
      </div>
    </div>
  );
}

const CSS = `
.holiday-popup-overlay {
  position: fixed; inset: 0; z-index: 300;
  display: flex; align-items: center; justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.62);
  backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
  animation: holiday-popup-fade 0.28s ease both;
  font-family: var(--font-sans), "Space Grotesk", system-ui, sans-serif;
}
.holiday-popup-card {
  position: relative;
  width: 100%; max-width: 400px;
  padding: 30px 26px 24px;
  text-align: center;
  color: #e8e8e8;
  background: linear-gradient(180deg, rgba(22, 22, 26, 0.96), rgba(10, 10, 12, 0.98));
  border: 1px solid transparent;
  border-radius: 16px;
  background-clip: padding-box;
  box-shadow:
    0 0 0 1px rgba(153, 69, 255, 0.35),
    0 0 28px rgba(153, 69, 255, 0.22),
    0 0 48px rgba(20, 241, 149, 0.12),
    0 24px 60px rgba(0, 0, 0, 0.6);
  animation: holiday-popup-rise 0.36s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  overflow: hidden;
}
.holiday-popup-card::before {
  content: ""; position: absolute; top: 0; left: 0; right: 0; height: 3px;
  background: linear-gradient(90deg, #14F195 0%, #9945FF 100%);
}
.holiday-popup-x {
  position: absolute; top: 12px; right: 12px;
  width: 30px; height: 30px; border-radius: 8px;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08);
  color: #9a9a9a; cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;
}
.holiday-popup-x:hover { color: #fff; border-color: rgba(20, 241, 149, 0.5); }
.holiday-popup-x:focus-visible, .holiday-popup-btn:focus-visible, .holiday-popup-msg a:focus-visible {
  outline: 2px solid #14F195; outline-offset: 2px;
}
.holiday-popup-icon {
  display: flex; justify-content: center; margin: 2px 0 12px;
  filter: drop-shadow(0 0 10px rgba(153, 69, 255, 0.35));
}
.holiday-popup-eyebrow {
  font-family: var(--font-mono), "JetBrains Mono", ui-monospace, monospace;
  font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase;
  background: linear-gradient(90deg, #14F195, #9945FF);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  margin-bottom: 10px;
}
.holiday-popup-msg {
  margin: 0 0 22px;
  font-size: 19px; line-height: 1.45; font-weight: 500;
  color: #f2f2f2;
}
.holiday-popup-msg a {
  color: #14F195; text-decoration: none;
  border-bottom: 1px solid rgba(20, 241, 149, 0.35);
}
.holiday-popup-msg a:hover { border-bottom-color: #14F195; }
.holiday-popup-btn {
  min-width: 140px; padding: 10px 22px;
  border-radius: 10px; border: none; cursor: pointer;
  font: inherit; font-size: 14px; font-weight: 600; letter-spacing: 0.02em;
  color: #0a0a0a;
  background: linear-gradient(135deg, #14F195 0%, #7d6bff 60%, #9945FF 100%);
  transition: filter 0.15s ease, transform 0.15s ease;
}
.holiday-popup-btn:hover { filter: brightness(1.08); transform: translateY(-1px); }

@keyframes holiday-popup-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes holiday-popup-rise {
  from { opacity: 0; transform: translateY(10px) scale(0.98); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 480px) {
  .holiday-popup-card { padding: 26px 20px 22px; }
  .holiday-popup-msg { font-size: 17px; }
}

@media (prefers-reduced-motion: reduce) {
  .holiday-popup-overlay, .holiday-popup-card { animation: none; }
  .holiday-popup-btn { transition: none; }
  .holiday-popup-btn:hover { transform: none; }
}
`;
