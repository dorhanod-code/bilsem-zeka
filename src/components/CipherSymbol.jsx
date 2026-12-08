import { CIPHER_SYMBOLS } from '../engines/cipherEngine';

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];

function renderOuterEmblem(shapeIdx, color) {
  switch (shapeIdx) {
    case 0: // Daire
      return <circle cx="20" cy="20" r="14" fill={color} />;
    case 1: // Yuvarlak Kare
      return <rect x="6" y="6" width="28" height="28" rx="6" fill={color} />;
    case 2: // Üçgen
      return <path d="M20 4 36 34H4Z" fill={color} strokeLinejoin="round" />;
    case 3: // Baklava
      return <path d="M20 3 37 20 20 37 3 20Z" fill={color} />;
    case 4: // 5 Köşeli Yıldız
      return <path d="M20 3 24.8 13.5 36.5 14.8 27.8 22.8 30.2 34.5 20 28.6 9.8 34.5 12.2 22.8 3.5 14.8 15.2 13.5Z" fill={color} />;
    case 5: // Altıgen
      return <path d="M12 5 28 5 36 20 28 35 12 35 4 20Z" fill={color} />;
    case 6: // Artı / Haç
      return <path d="M14 5H26V14H35V26H26V35H14V26H5V14H14Z" fill={color} />;
    case 7: // Beşgen
      return <path d="M20 4 36 16 30 35H10L4 16Z" fill={color} />;
    case 8: // Hilal
      return <path d="M26 6 A14 14 0 1 0 26 34 A10 10 0 1 1 26 6Z" fill={color} />;
    case 9: // Kalkan
      return <path d="M7 7H33V20C33 28 26 34 20 36C14 34 7 28 7 20Z" fill={color} />;
    case 10: // Kum Saati / Papyon (iç işaretin taşmaması için dengeli orta bel)
      return <path d="M6 5H34L27 20L34 35H6L13 20Z" fill={color} strokeLinejoin="round" />;
    case 11: // Kalın Halka
    default:
      return <circle cx="20" cy="20" r="12" fill="none" stroke={color} strokeWidth="6.5" />;
  }
}

function renderInnerMark(markIdx, shapeIdx) {
  if (shapeIdx === 8 || shapeIdx === 11) {
    return null;
  }

  // Üçgenin görsel merkezine (y=23.5) hizalama ve kum saatinde dar bele güvenli ölçekleme
  const transform =
    shapeIdx === 2
      ? 'translate(0, 3.5)'
      : shapeIdx === 10
        ? 'translate(20, 20) scale(0.76) translate(-20, -20)'
        : undefined;

  let markNode;
  switch (markIdx) {
    case 0: // Beyaz nokta
      markNode = <circle cx="20" cy="20" r="3.2" fill="#ffffff" />;
      break;
    case 1: // Yatay çizgi
      markNode = <line x1="14" y1="20" x2="26" y2="20" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />;
      break;
    case 2: // İçi boş küçük halka
      markNode = <circle cx="20" cy="20" r="4.2" fill="none" stroke="#ffffff" strokeWidth="2.4" />;
      break;
    case 3: // Küçük artı
      markNode = (
        <g stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round">
          <line x1="20" y1="15.5" x2="20" y2="24.5" />
          <line x1="15.5" y1="20" x2="24.5" y2="20" />
        </g>
      );
      break;
    case 4: // Küçük baklava
      markNode = <polygon points="20,15.5 24.5,20 20,24.5 15.5,20" fill="#ffffff" />;
      break;
    default: // İki nokta
      markNode = (
        <g fill="#ffffff">
          <circle cx="16.8" cy="20" r="2.1" />
          <circle cx="23.2" cy="20" r="2.1" />
        </g>
      );
      break;
  }

  return transform ? <g transform={transform}>{markNode}</g> : markNode;
}

export function CipherSymbol({ symbol, size = 32 }) {
  const index = CIPHER_SYMBOLS.indexOf(symbol);
  const safeIndex = index < 0 ? 0 : index;
  const shapeIdx = safeIndex % 12;
  const color = COLORS[(safeIndex + Math.floor(safeIndex / 12) * 2) % COLORS.length];
  const markIdx = Math.floor(safeIndex / 12) % 6;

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
      {renderOuterEmblem(shapeIdx, color)}
      {renderInnerMark(markIdx, shapeIdx)}
    </svg>
  );
}

export function CipherSymbolStrip({ symbols, size = 'md', className = '' }) {
  const list = Array.isArray(symbols) ? symbols : [];
  const isDense = list.length >= 5;
  const isFour = list.length === 4;

  // Küçük telefon ekranlarında 4-5 sembollü satırların 2 satıra kırılmasını önleyen duyarlı kutu boyutu
  const boxCls =
    size === 'lg'
      ? 'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl'
      : size === 'sm'
        ? isDense
          ? 'w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl'
          : isFour
            ? 'w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl'
            : 'w-8 h-8 sm:w-9 sm:h-9 rounded-xl'
        : isDense
          ? 'w-8 h-8 sm:w-10 sm:h-10 rounded-xl'
          : 'w-9 h-9 sm:w-10 sm:h-10 rounded-xl';

  return (
    <div className={`flex items-center justify-center ${isDense ? 'gap-1' : 'gap-1 sm:gap-1.5'} flex-nowrap ${className}`}>
      {list.map((symbol, index) => (
        <span
          key={`${symbol}-${index}`}
          className={`flex items-center justify-center shrink-0 bg-slate-50 border border-slate-200 shadow-2xs [&>svg]:w-[74%] [&>svg]:h-[74%] ${boxCls}`}
        >
          <CipherSymbol symbol={symbol} size={28} />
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
