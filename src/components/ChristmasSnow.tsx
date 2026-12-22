'use client';

// Christmas snow decorations for StocksOnSolana (22–29 Dec 2026).
// Self-contained: mounted once in src/app/layout.tsx. To remove, delete this file
// and its import + <ChristmasSnow /> line in the layout.
// Auto-cutoff fallback: hidden from Melbourne midnight, 30 Dec 2026. The cutoff is
// applied by an inline script + html[data-xmas-off] CSS (not React state), because
// the homepage is statically prerendered and React leaves the prerendered DOM in
// place when hydration finds a server/client mismatch.

import { useEffect } from 'react';

const CUTOFF_MS = Date.parse('2026-12-30T00:00:00+11:00');

// Deterministic pseudo-random so server and client render identical markup.
function rand(seed: number) {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const FLAKE_COUNT = 42;

const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, i) => {
  const r = (k: number) => rand(i * 7 + k);
  const glyph = r(1) < 0.32;
  const size = glyph ? 9 + r(2) * 9 : 2 + r(2) * 4;
  return {
    glyph,
    left: +(r(4) * 100).toFixed(2),
    size: +size.toFixed(1),
    opacity: +(glyph ? 0.28 + r(5) * 0.32 : 0.35 + r(5) * 0.45).toFixed(2),
    duration: +(glyph ? 14 + r(6) * 10 : 9 + r(6) * 9).toFixed(1),
    delay: +(-r(7) * 24).toFixed(1),
    sway: +((r(8) - 0.5) * 70).toFixed(1),
    swayDur: +(3 + r(9) * 4).toFixed(1),
    staticTop: +(r(10) * 100).toFixed(1),
    blur: !glyph && r(11) > 0.6,
  };
});

const LIGHT_COLORS = ['#fff4d6', '#14F195', '#9945FF', '#ff4d5e', '#ffc94a', '#fff4d6', '#14F195', '#9945FF'];
const LIGHT_COUNT = 26;

function SnowflakeGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="M12 5.2 9.8 3.4M12 5.2l2.2-1.8M12 18.8l-2.2 1.8M12 18.8l2.2 1.8" />
      <path d="M6 8.6 3.2 8.9M6 8.6 5.6 5.9M18 15.4l2.8-.3M18 15.4l.4 2.7" />
      <path d="M6 15.4l-2.8.3M6 15.4l-.4 2.7M18 8.6l2.8.3M18 8.6l-.4-2.7" />
    </svg>
  );
}

export default function ChristmasSnow() {
  useEffect(() => {
    const check = () => {
      if (Date.now() >= CUTOFF_MS) document.documentElement.setAttribute('data-xmas-off', '');
    };
    check();
    const remaining = CUTOFF_MS - Date.now();
    // setTimeout max is ~24.8 days; the gap to 30 Dec is well under that.
    const t = window.setTimeout(check, Math.max(0, remaining));
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: CUTOFF_SCRIPT }} />
      <div className="xmas-root" aria-hidden="true">
      <style>{CSS}</style>

      {/* Top-edge garland: wire, fairy lights and a frosted snow drift */}
      <div className="xmas-top">
        <svg className="xmas-drift" viewBox="0 0 1440 26" preserveAspectRatio="none">
          <defs>
            <linearGradient id="xmas-snow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="0.7" stopColor="#e6f3ff" stopOpacity="0.85" />
              <stop offset="1" stopColor="#bfe3ff" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path
            fill="url(#xmas-snow)"
            d="M0 0h1440v6c-30 0-40 9-66 9s-30-8-58-8-34 12-62 12-32-10-60-10-36 8-64 8-30-9-58-9-34 11-62 11-30-8-58-8-36 10-64 10-32-11-60-11-34 7-62 7-30-8-58-8-36 12-64 12-32-10-60-10-34 8-62 8-30-9-58-9-36 10-64 10-32-11-60-11-34 7-62 7-30-8-58-8-36 12-64 12-30-10-58-10-36 8-64 8-32-9-60-9-34 11-62 11-30-8-58-8V0z"
          />
        </svg>
        <div className="xmas-lights">
          {Array.from({ length: LIGHT_COUNT }, (_, i) => {
            const sag = Math.sin(((i % 6) / 6) * Math.PI) * 5;
            return (
              <span
                key={i}
                className="xmas-light"
                style={{
                  ['--c' as string]: LIGHT_COLORS[i % LIGHT_COLORS.length],
                  ['--sag' as string]: `${sag.toFixed(1)}px`,
                  ['--d' as string]: `${((i * 0.37) % 3).toFixed(2)}s`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Falling snowflakes */}
      <div className="xmas-fall">
        {FLAKES.map((f, i) => (
          <span
            key={i}
            className={`xmas-flake${f.glyph ? ' is-glyph' : ''}`}
            style={{
              left: `${f.left}%`,
              ['--s' as string]: `${f.size}px`,
              ['--o' as string]: f.opacity,
              ['--dur' as string]: `${f.duration}s`,
              ['--delay' as string]: `${f.delay}s`,
              ['--sway' as string]: `${f.sway}px`,
              ['--swaydur' as string]: `${f.swayDur}s`,
              ['--top' as string]: `${f.staticTop}%`,
              ['--blur' as string]: f.blur ? '1px' : '0px',
            }}
          >
            <span className="xmas-flake-inner">{f.glyph ? <SnowflakeGlyph /> : null}</span>
          </span>
        ))}
      </div>
      </div>
    </>
  );
}

// Runs synchronously as the HTML parses, so an expired decoration never flashes.
const CUTOFF_SCRIPT = `try{if(Date.now()>=${CUTOFF_MS}){document.documentElement.setAttribute('data-xmas-off','')}}catch(e){}`;

const CSS = `
html[data-xmas-off] .xmas-root { display: none !important; }
.xmas-root { position: fixed; inset: 0; pointer-events: none; z-index: 60; /* above sticky header (50) and footer (40), below modals (100/200) */ overflow: hidden; }
.xmas-root * { pointer-events: none; }

.xmas-top { position: absolute; top: 0; left: 0; right: 0; height: 30px; }
.xmas-drift {
  position: absolute; top: 0; left: 0; width: 100%; height: 13px; display: block;
  filter: drop-shadow(0 1px 2px rgba(160, 210, 255, 0.35));
}
.xmas-lights {
  position: absolute; top: 3px; left: 0; right: 0; height: 26px;
  display: flex; justify-content: space-around; align-items: flex-start;
}
.xmas-light {
  position: relative; display: block; width: 5px; height: 8px; margin-top: calc(2px + var(--sag));
  border-radius: 50% 50% 45% 45%;
  background: var(--c);
  box-shadow: 0 0 5px 1.5px var(--c), 0 0 12px 3px color-mix(in srgb, var(--c) 55%, transparent);
  opacity: 0.9;
  animation: xmas-twinkle 3.2s ease-in-out infinite;
  animation-delay: var(--d);
}
.xmas-light::before {
  content: ""; position: absolute; top: -4px; left: 1px; width: 3px; height: 4px;
  background: #2a4d2f; border-radius: 1px;
}
@keyframes xmas-twinkle { 0%, 100% { opacity: 0.95; } 50% { opacity: 0.5; } }

.xmas-fall { position: absolute; inset: 0; }
.xmas-flake {
  position: absolute; top: -6vh; display: block;
  width: var(--s); height: var(--s);
  animation: xmas-fall var(--dur) linear infinite;
  animation-delay: var(--delay);
  will-change: transform;
}
.xmas-flake-inner {
  display: block; width: 100%; height: 100%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(220,240,255,0.7) 60%, rgba(220,240,255,0) 100%);
  opacity: var(--o);
  filter: blur(var(--blur));
  box-shadow: 0 0 4px rgba(200, 230, 255, 0.35);
  animation: xmas-sway var(--swaydur) ease-in-out infinite alternate;
  animation-delay: var(--delay);
}
.xmas-flake.is-glyph .xmas-flake-inner {
  background: none; border-radius: 0; box-shadow: none; filter: none;
  color: #eaf6ff;
  text-shadow: 0 0 6px rgba(153, 196, 255, 0.55);
}
.xmas-flake.is-glyph .xmas-flake-inner svg { display: block; }

@keyframes xmas-fall {
  from { transform: translate3d(0, -6vh, 0); }
  to { transform: translate3d(0, 112vh, 0); }
}
@keyframes xmas-sway {
  from { transform: translate3d(calc(var(--sway) * -1), 0, 0) rotate(0deg); }
  to { transform: translate3d(var(--sway), 0, 0) rotate(180deg); }
}

@media (max-width: 640px) {
  .xmas-flake:nth-child(2n) { display: none; }
  .xmas-light:nth-child(2n) { display: none; }
  .xmas-drift { height: 10px; }
}

@media (prefers-reduced-motion: reduce) {
  .xmas-flake { animation: none; top: var(--top); will-change: auto; }
  .xmas-flake-inner { animation: none; }
  .xmas-flake:nth-child(n+13) { display: none; }
  .xmas-light { animation: none; }
}
`;
