import { CIPHER_SYMBOLS } from '../engines/cipherEngine';

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];

export function CipherSymbol({ symbol, size = 32 }) {
  const index = CIPHER_SYMBOLS.indexOf(symbol);
  const safeIndex = index < 0 ? 0 : index;
  const shape = safeIndex % 6;
  const color = COLORS[Math.floor(safeIndex / 6) % COLORS.length];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className="shrink-0 select-none"
      role="img"
      aria-label={`Şifre sembolü ${safeIndex + 1}`}
      focusable="false"
    >
      {shape === 0 && <circle cx="20" cy="20" r="13" fill={color} />}
      {shape === 1 && <rect x="7" y="7" width="26" height="26" rx="5" fill={color} />}
      {shape === 2 && <path d="M20 5 35 33H5Z" fill={color} />}
      {shape === 3 && <path d="m20 4 16 16-16 16L4 20Z" fill={color} />}
      {shape === 4 && <path d="m20 3 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill={color} />}
      {shape === 5 && <path d="m12 5 16 0 9 15-9 15H12L3 20Z" fill={color} />}
      <circle cx="20" cy="20" r="3" fill="white" opacity="0.9" />
    </svg>
  );
}

export function CipherSymbolStrip({ symbols, size = 'md', className = '' }) {
  const boxSize = size === 'sm' ? 36 : size === 'lg' ? 56 : 40;
  return (
    <div className={`flex items-center justify-center gap-1.5 flex-wrap ${className}`}>
      {symbols.map((symbol, index) => (
        <span
          key={`${symbol}-${index}`}
          className="flex items-center justify-center bg-slate-50 border border-slate-200 shadow-2xs"
          style={{ width: boxSize, height: boxSize, borderRadius: size === 'lg' ? 16 : 12 }}
        >
          <CipherSymbol symbol={symbol} size={boxSize * 0.72} />
        </span>
      ))}
    </div>
  );
}

export function CipherText({ text }) {
  const content = String(text || '');
  const parts = [];
  let cursor = 0;

  while (cursor < content.length) {
    let nextIndex = -1;
    let nextSymbol = null;
    for (const symbol of CIPHER_SYMBOLS) {
      const index = content.indexOf(symbol, cursor);
      if (index >= 0 && (nextIndex < 0 || index < nextIndex)) {
        nextIndex = index;
        nextSymbol = symbol;
      }
    }

    if (nextIndex < 0) {
      parts.push(content.slice(cursor));
      break;
    }
    if (nextIndex > cursor) parts.push(content.slice(cursor, nextIndex));
    parts.push(<CipherSymbol key={`${nextIndex}-${nextSymbol}`} symbol={nextSymbol} size={20} />);
    cursor = nextIndex + nextSymbol.length;
  }

  return <span className="inline-flex flex-wrap items-center gap-0.5 align-middle">{parts}</span>;
}

export function cipherTextForSpeech(text) {
  return CIPHER_SYMBOLS.reduce(
    (spoken, symbol, index) => spoken.split(symbol).join(`şifre sembolü ${index + 1}`),
    String(text || '')
  )
    .replace(/=/g, ' eşittir ')
    .replace(/→/g, ' olur; ');
}
