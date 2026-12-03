import { ISSUER_COLOR, isBadgedIssuer, showLeveragedNote } from '@/lib/issuers';

export default function IssuerBadge({
  provider,
  name,
  symbol,
  compact = false,
}: {
  provider: string;
  name?: string;
  symbol?: string;
  compact?: boolean;
}) {
  if (!isBadgedIssuer(provider)) return null;
  const color = ISSUER_COLOR[provider];
  const leveraged = showLeveragedNote(provider, name, symbol);
  return (
    <span
      className={compact ? 'issuer-badge issuer-badge-compact' : 'issuer-badge'}
      style={{
        color,
        border: `1px solid ${color}55`,
        background: `${color}18`,
      }}
      title={leveraged ? `${provider} leveraged wrapper` : provider}
    >
      {provider.toUpperCase()}
      {leveraged ? <span className="issuer-badge-lev">Leveraged</span> : null}
    </span>
  );
}
