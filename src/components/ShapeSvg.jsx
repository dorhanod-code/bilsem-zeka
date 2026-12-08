import { useId } from 'react';
import { FigureGroundSvg, PictogramSvg } from './PictogramSvg';

const COLOR_MAP = {
  blue: '#2563eb',
  red: '#dc2626',
  green: '#16a34a',
  orange: '#ea580c',
  amber: '#f59e0b',
  purple: '#9333ea',
  teal: '#0891b2',
};

function resolveColor(c) {
  if (!c) return '#2563eb';
  return COLOR_MAP[c] || c;
}

const QUAD_PATHS = [
  'M 50 50 L 50 12 A 38 38 0 0 1 88 50 Z', // 0: Sağ üst
  'M 50 50 L 88 50 A 38 38 0 0 1 50 88 Z', // 1: Sağ alt
  'M 50 50 L 50 88 A 38 38 0 0 1 12 50 Z', // 2: Sol alt
  'M 50 50 L 12 50 A 38 38 0 0 1 50 12 Z', // 3: Sol üst
];

const SEGMENT_COORDS = {
  top: [18, 18, 82, 18],
  right: [82, 18, 82, 82],
  bottom: [18, 82, 82, 82],
  left: [18, 18, 18, 82],
  diag1: [18, 18, 82, 82],
  diag2: [82, 18, 18, 82],
  midH: [18, 50, 82, 50],
  midV: [50, 18, 50, 82],
};

const DOT_COORDS = [22, 50, 78];

function renderBaseShape(shape, { fillColor, strokeColor, strokeWidth, dotted, halfClipId }) {
  const dot = dotted ? (
    <circle cx="50" cy="50" r="10.5" fill="#ffffff" stroke={strokeColor} strokeWidth="3" />
  ) : null;

  const paintShape = (f, sw = strokeWidth) => {
    switch (shape) {
      case 'circle':
        return <circle cx="50" cy="50" r="36" fill={f} stroke={strokeColor} strokeWidth={sw} />;
      case 'square':
        return (
          <rect
            x="16"
            y="16"
            width="68"
            height="68"
            rx="10"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
          />
        );
      case 'triangle':
        return (
          <polygon
            points="50,12 88,82 12,82"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'diamond':
        return (
          <polygon
            points="50,10 90,50 50,90 10,50"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'star':
        return (
          <polygon
            points="50,10 61,36 89,38 67,56 74,84 50,69 26,84 33,56 11,38 39,36"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'arrow':
        return (
          <polygon
            points="50,10 86,46 66,46 66,88 34,88 34,46 14,46"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'hexagon':
        return (
          <polygon
            points="50,10 86,30 86,70 50,90 14,70 14,30"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'pentagon':
        return (
          <polygon
            points="50,10 88,38 73,84 27,84 12,38"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'cross':
        return (
          <polygon
            points="38,14 62,14 62,38 86,38 86,62 62,62 62,86 38,86 38,62 14,62 14,38 38,38"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'crescent':
        return (
          <path
            d="M68 18 A36 36 0 1 0 68 82 A25 25 0 1 1 68 18 Z"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'semicircle':
        return (
          <path
            d="M14 66 A36 36 0 0 1 86 66 Z"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'l_shape':
        return (
          <polygon
            points="24,14 48,14 48,62 80,62 80,86 24,86"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'flag':
        return (
          <polygon
            points="26,14 42,14 42,18 82,34 42,50 42,86 26,86"
            fill={f}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      default:
        return <circle cx="50" cy="50" r="34" fill={f} stroke={strokeColor} strokeWidth={sw} />;
    }
  };

  if (halfClipId) {
    return (
      <>
        {paintShape('#ffffff', strokeWidth)}
        <g clipPath={`url(#${halfClipId})`}>{paintShape(strokeColor, 0)}</g>
        {paintShape('none', strokeWidth)}
      </>
    );
  }

  return (
    <>
      {paintShape(fillColor, strokeWidth)}
      {shape === 'crescent'
        ? dotted && <circle cx="26" cy="50" r="5.5" fill="#ffffff" stroke={strokeColor} strokeWidth="2.4" />
        : shape === 'triangle'
          ? dotted && <circle cx="50" cy="60" r="9" fill="#ffffff" stroke={strokeColor} strokeWidth="3" />
          : shape === 'star' || shape === 'arrow'
            ? dotted && <circle cx="50" cy="53" r="8" fill="#ffffff" stroke={strokeColor} strokeWidth="2.5" />
            : shape === 'l_shape'
              ? dotted && <circle cx="36" cy="74" r="7" fill="#ffffff" stroke={strokeColor} strokeWidth="2.5" />
              : shape === 'flag'
                ? dotted && <circle cx="48" cy="34" r="6.5" fill="#ffffff" stroke={strokeColor} strokeWidth="2.5" />
                : dot}
    </>
  );
}

/**
 * Raven-tarzı sürekli geometrik mozaik / desen katmanları.
 * Hem bütün tablo (`mosaic_pattern`) hem de kesilmiş tek parça (`mosaic_piece`)
 * aynı 0..100 koordinat sisteminde çizildiği için kenar hizaları piksel-hassas eşleşir.
 */
function renderMosaicArtwork({
  family = 'concentric',
  primary = '#2563eb',
  secondary = '#f59e0b',
  accent = '#10b981',
  variant = 0,
}) {
  const c1 = resolveColor(primary);
  const c2 = resolveColor(secondary);
  const c3 = resolveColor(accent);

  switch (family) {
    case 'concentric':
      return (
        <g>
          <rect x="0" y="0" width="100" height="100" fill="#f8fafc" />
          <circle cx="50" cy="50" r="46" fill="none" stroke={c1} strokeWidth="7" />
          <circle cx="50" cy="50" r="31" fill="none" stroke={c2} strokeWidth="6" />
          <circle cx="50" cy="50" r="16" fill={c3} stroke={c1} strokeWidth="3.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke={c1} strokeWidth="3" strokeDasharray={variant % 2 ? '6 4' : undefined} />
          <line x1="50" y1="0" x2="50" y2="100" stroke={c1} strokeWidth="3" strokeDasharray={variant % 2 ? '6 4' : undefined} />
          {variant >= 1 && (
            <>
              <circle cx="18" cy="18" r="6" fill={c2} />
              <circle cx="82" cy="18" r="6" fill={c3} />
              <circle cx="18" cy="82" r="6" fill={c3} />
              <circle cx="82" cy="82" r="6" fill={c2} />
            </>
          )}
        </g>
      );

    case 'diagonal_weave':
      return (
        <g>
          <rect x="0" y="0" width="100" height="100" fill="#fffbeb" />
          <polygon points="0,0 50,0 0,50" fill={c1} opacity="0.88" />
          <polygon points="100,100 50,100 100,50" fill={c1} opacity="0.88" />
          <polygon points="100,0 50,0 100,50" fill={c2} opacity="0.85" />
          <polygon points="0,100 50,100 0,50" fill={c2} opacity="0.85" />
          <line x1="0" y1="0" x2="100" y2="100" stroke="#1e293b" strokeWidth="5" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="#1e293b" strokeWidth="5" />
          <polygon points="50,18 82,50 50,82 18,50" fill="#ffffff" stroke={c3} strokeWidth="5" />
          <circle cx="50" cy="50" r="11" fill={variant % 2 ? c1 : c3} />
        </g>
      );

    case 'diamond_lattice':
      return (
        <g>
          <rect x="0" y="0" width="100" height="100" fill="#f1f5f9" />
          <polygon points="50,6 94,50 50,94 6,50" fill={c2} opacity="0.28" stroke={c1} strokeWidth="6" />
          <polygon points="50,24 76,50 50,76 24,50" fill={c3} opacity="0.45" stroke={c2} strokeWidth="4.5" />
          <rect x="12" y="12" width="18" height="18" rx="4" fill={c1} />
          <rect x="70" y="12" width="18" height="18" rx="4" fill={c3} />
          <rect x="12" y="70" width="18" height="18" rx="4" fill={c3} />
          <rect x="70" y="70" width="18" height="18" rx="4" fill={c1} />
          <line x1="50" y1="0" x2="50" y2="100" stroke={c1} strokeWidth="3.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke={c2} strokeWidth="3.5" />
        </g>
      );

    case 'corner_petals':
      return (
        <g>
          <rect x="0" y="0" width="100" height="100" fill="#f8fafc" />
          <circle cx="0" cy="0" r="36" fill={c1} opacity="0.85" />
          <circle cx="100" cy="0" r="36" fill={c2} opacity="0.85" />
          <circle cx="0" cy="100" r="36" fill={c2} opacity="0.85" />
          <circle cx="100" cy="100" r="36" fill={c1} opacity="0.85" />
          <circle cx="0" cy="0" r="20" fill="#ffffff" />
          <circle cx="100" cy="0" r="20" fill="#ffffff" />
          <circle cx="0" cy="100" r="20" fill="#ffffff" />
          <circle cx="100" cy="100" r="20" fill="#ffffff" />
          <rect x="34" y="34" width="32" height="32" rx="6" fill={c3} stroke="#1e293b" strokeWidth="3.5" />
          <circle cx="50" cy="50" r="8" fill="#ffffff" />
        </g>
      );

    case 'crossing_bands':
      return (
        <g>
          <rect x="0" y="0" width="100" height="100" fill="#f8fafc" />
          <rect x="0" y="18" width="100" height="16" fill={c1} opacity="0.82" />
          <rect x="0" y="66" width="100" height="16" fill={c2} opacity="0.82" />
          <rect x="18" y="0" width="16" height="100" fill={c3} opacity="0.78" />
          <rect x="66" y="0" width="16" height="100" fill={c1} opacity="0.65" />
          <rect x="18" y="18" width="16" height="16" fill="#1e293b" />
          <rect x="66" y="66" width="16" height="16" fill="#1e293b" />
          <circle cx="74" cy="26" r="6" fill="#ffffff" />
          <circle cx="26" cy="74" r="6" fill="#ffffff" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="#475569" strokeWidth="2.5" strokeDasharray="5 4" />
        </g>
      );

    case 'quadrant_arcs':
    default:
      return (
        <g>
          <rect x="0" y="0" width="100" height="100" fill="#f8fafc" />
          <path d="M0 30 Q30 30 30 0" fill="none" stroke={c1} strokeWidth="7" />
          <path d="M100 30 Q70 30 70 0" fill="none" stroke={c2} strokeWidth="7" />
          <path d="M0 70 Q30 70 30 100" fill="none" stroke={c2} strokeWidth="7" />
          <path d="M100 70 Q70 70 70 100" fill="none" stroke={c1} strokeWidth="7" />
          <path d="M10 50 Q50 10 90 50 Q50 90 10 50 Z" fill={c3} opacity="0.32" stroke={c3} strokeWidth="4.5" />
          <circle cx="50" cy="50" r="14" fill={c1} stroke="#ffffff" strokeWidth="3" />
          <polygon points="50,41 59,50 50,59 41,50" fill="#ffffff" />
        </g>
      );
  }
}

export function ShapeSvg({
  kind = 'shape',
  shape = 'circle',
  color = '#2563eb',
  rotation = 0,
  fill = 'solid',
  size = 72,
  count = 1,
  scale = 'md',
  innerShape = null,
  innerColor = null,
  slices = [],
  dots = [],
  segs = [],
  stacks = [],
  heights = [],
  holes = [],
  cut = null,
  cuts = null,
  foldType = 'double_vh',
  gridSize = 3,
  cells = [],
  silhouette = false,
  cell = -1,
  faces = [],
  top = null,
  front = null,
  right = null,
  pictogram = '',
  label = '',
  flipX = false,
  flipY = false,
  wireframe = false,
  layers = [],
  // Yeni mozaik, dikkat kartı, sayı matrisi ve şekil denklemi prop'ları
  family = 'concentric',
  primary = '#2563eb',
  secondary = '#f59e0b',
  accent = '#10b981',
  variant = 0,
  missingRow = 1,
  missingCol = 1,
  tileRow = 1,
  tileCol = 1,
  tileRotation = 0,
  tileFlipX = false,
  cornerDot = null,
  outerFrame = 'solid',
  matrix = [],
  equations = [],
}) {
  const uid = useId().replace(/:/g, '');

  if (kind === 'pictogram') {
    return (
      <PictogramSvg
        pictogram={pictogram}
        size={size}
        silhouette={silhouette}
        flipX={flipX}
        rotation={rotation}
        wireframe={wireframe}
        color={color}
        label={label}
      />
    );
  }

  if (kind === 'figure_ground') {
    return <FigureGroundSvg layers={layers} size={size} />;
  }

  const mainColor = resolveColor(color);

  // YENİ: MEB GÖRSEL DESEN / MOZAİK BÜTÜNLEME (ANA TABLO)
  if (kind === 'mosaic_pattern') {
    const n = gridSize || 2;
    const step = 100 / n;
    const mx = missingCol * step;
    const my = missingRow * step;
    const clipId = `mosaic-board-${uid}`;
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label="Eksik parçalı görsel desen"
        className="select-none max-w-full h-auto rounded-2xl shadow-sm border-2 border-slate-300 bg-white"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="100" height="100" rx="6" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          {renderMosaicArtwork({ family, primary, secondary, accent, variant })}
          {/* Izgara çizgileri */}
          {Array.from({ length: n - 1 }, (_, i) => {
            const pos = (i + 1) * step;
            return (
              <g key={i}>
                <line x1={pos} y1="0" x2={pos} y2="100" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
                <line x1="0" y1={pos} x2="100" y2={pos} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
              </g>
            );
          })}
          {/* Kesilmiş eksik parça boşluğu */}
          <rect
            x={mx + 1}
            y={my + 1}
            width={step - 2}
            height={step - 2}
            rx="3"
            fill="#eef2ff"
            stroke="#4f46e5"
            strokeWidth="2.4"
            strokeDasharray="4 2"
          />
          <text
            x={mx + step / 2}
            y={my + step / 2 + 1}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={n === 2 ? '20' : '15'}
            fontWeight="900"
            fill="#4f46e5"
          >
            ?
          </text>
        </g>
      </svg>
    );
  }

  // YENİ: MEB GÖRSEL DESEN / MOZAİK BÜTÜNLEME (TEK PARÇA SEÇENEK)
  if (kind === 'mosaic_piece') {
    const n = gridSize || 2;
    const step = 100 / n;
    const vx = tileCol * step;
    const vy = tileRow * step;
    const cx = vx + step / 2;
    const cy = vy + step / 2;
    const transforms = [];
    if (tileRotation) transforms.push(`rotate(${tileRotation} ${cx} ${cy})`);
    if (tileFlipX) transforms.push(`translate(${2 * cx} 0) scale(-1 1)`);

    return (
      <svg
        width={size}
        height={size}
        viewBox={`${vx} ${vy} ${step} ${step}`}
        role="img"
        aria-label="Desen parçası seçeneği"
        className="select-none max-w-full h-auto rounded-xl border-2 border-slate-300 bg-white overflow-hidden"
      >
        <g transform={transforms.join(' ')}>
          {renderMosaicArtwork({ family, primary, secondary, accent, variant })}
        </g>
      </svg>
    );
  }

  // YENİ: MEB GÖRSEL DİKKAT — BİREBİR EŞİNİ BUL (DETAYLI KART)
  if (kind === 'exact_match_card') {
    const stripeId = `exact-stripe-${uid}`;
    const dotPatId = `exact-dotpat-${uid}`;
    const halfId = `exact-half-${uid}`;
    const isOutline = fill === 'outline';
    const isDotted = fill === 'dotted';
    const isStriped = fill === 'striped';
    const isHalf = fill === 'half';
    const shapeFill = isOutline
      ? '#ffffff'
      : isStriped
        ? `url(#${stripeId})`
        : isDotted
          ? `url(#${dotPatId})`
          : mainColor;
    const dotCoords = {
      tl: [16, 16],
      tr: [84, 16],
      bl: [16, 84],
      br: [84, 84],
    };
    const dotPos = cornerDot?.position ? dotCoords[cornerDot.position] : null;

    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Detaylı görsel kart" className="select-none max-w-full h-auto">
        <defs>
          {isStriped && (
            <pattern id={stripeId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="10" height="10" fill="#ffffff" />
              <line x1="0" y1="0" x2="0" y2="10" stroke={mainColor} strokeWidth="4.5" />
            </pattern>
          )}
          {isDotted && (
            <pattern id={dotPatId} width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" fill="#ffffff" />
              <circle cx="6" cy="6" r="3" fill={mainColor} />
            </pattern>
          )}
          {isHalf && (
            <clipPath id={halfId}>
              <rect x="0" y="0" width="50" height="100" />
            </clipPath>
          )}
        </defs>
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="14"
          fill="#ffffff"
          stroke={outerFrame === 'dashed' ? '#6366f1' : '#cbd5e1'}
          strokeWidth={outerFrame === 'double' ? '4' : '2.5'}
          strokeDasharray={outerFrame === 'dashed' ? '6 4' : undefined}
        />
        {outerFrame === 'double' && (
          <rect x="10" y="10" width="80" height="80" rx="10" fill="none" stroke="#94a3b8" strokeWidth="1.8" />
        )}
        <g transform={`translate(50, 50) scale(0.74) rotate(${rotation}) translate(-50, -50)`}>
          {renderBaseShape(shape, {
            fillColor: shapeFill,
            strokeColor: mainColor,
            strokeWidth: isOutline || isStriped || isHalf ? 6 : 3,
            dotted: isDotted && !innerShape,
            halfClipId: isHalf ? halfId : null,
          })}
        </g>
        {innerShape && (
          <g transform="translate(50, 50) scale(0.32) translate(-50, -50)">
            {renderBaseShape(innerShape, {
              fillColor: resolveColor(innerColor || '#ffffff'),
              strokeColor: '#1e293b',
              strokeWidth: 5,
              dotted: false,
            })}
          </g>
        )}
        {dotPos && (
          <circle
            cx={dotPos[0]}
            cy={dotPos[1]}
            r="7.5"
            fill={resolveColor(cornerDot.color || '#f59e0b')}
            stroke="#1e293b"
            strokeWidth="2"
          />
        )}
      </svg>
    );
  }

  // YENİ: MEB SAYI MATRİSİ (2x2 / 3x3 TABLO İÇİ SAYI İLİŞKİSİ)
  if (kind === 'number_matrix') {
    const rows = matrix || [];
    const n = rows.length || 2;
    const cellW = 84 / n;
    const start = 8;
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Sayı matrisi tablosu" className="select-none max-w-full h-auto">
        <rect x="4" y="4" width="92" height="92" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
        {rows.map((row, r) =>
          row.map((val, c) => {
            const x = start + c * cellW;
            const y = start + r * cellW;
            const isMissing = val === null || val === '?';
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={x + 2}
                  y={y + 2}
                  width={cellW - 4}
                  height={cellW - 4}
                  rx="6"
                  fill={isMissing ? '#eef2ff' : '#ffffff'}
                  stroke={isMissing ? '#4f46e5' : '#94a3b8'}
                  strokeWidth={isMissing ? '2.4' : '1.6'}
                  strokeDasharray={isMissing ? '4 2' : undefined}
                />
                <text
                  x={x + cellW / 2}
                  y={y + cellW / 2 + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={n === 2 ? '18' : '13'}
                  fontWeight="900"
                  fill={isMissing ? '#4f46e5' : '#0f172a'}
                >
                  {isMissing ? '?' : String(val)}
                </text>
              </g>
            );
          })
        )}
      </svg>
    );
  }

  // YENİ: MEB ŞEKİL–SAYI EŞİTLİĞİ (GÖRSEL DENKLEM)
  if (kind === 'symbol_equation') {
    const rows = equations || [];
    const rowH = rows.length > 0 ? 92 / rows.length : 30;
    return (
      <svg
        width={size * 1.35}
        height={size}
        viewBox="0 0 150 100"
        role="img"
        aria-label="Şekil sayı eşitliği"
        className="select-none max-w-full h-auto"
      >
        <rect x="2" y="2" width="146" height="96" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
        {rows.map((eq, idx) => {
          const cy = 6 + idx * rowH + rowH / 2;
          const renderItem = (item, cx) => (
            <g transform={`translate(${cx}, ${cy}) scale(0.22) translate(-50, -50)`}>
              {renderBaseShape(item.shape, {
                fillColor: resolveColor(item.color),
                strokeColor: resolveColor(item.color),
                strokeWidth: 4,
                dotted: false,
              })}
            </g>
          );
          return (
            <g key={idx}>
              {idx > 0 && <line x1="12" y1={6 + idx * rowH} x2="138" y2={6 + idx * rowH} stroke="#e2e8f0" strokeWidth="1.2" />}
              {renderItem(eq.left, 26)}
              <text x="50" y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="900" fill="#475569">
                {eq.op || '+'}
              </text>
              {renderItem(eq.right, 74)}
              <text x="97" y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="900" fill="#475569">
                =
              </text>
              <text
                x="124"
                y={cy + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="16"
                fontWeight="900"
                fill={eq.result === '?' ? '#4f46e5' : '#0f172a'}
              >
                {String(eq.result)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (kind === 'polyomino') {
    const tileSize = 66 / gridSize;
    const offset = (100 - tileSize * gridSize) / 2;
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Renkli parça şekli" className="select-none">
        {cells.map((item, index) => {
          const x = offset + item.column * tileSize;
          const y = offset + item.row * tileSize;
          const tileColor = resolveColor(item.color || color);
          return (
            <g key={`${item.row}-${item.column}-${index}`}>
              <rect
                x={x}
                y={y}
                width={tileSize}
                height={tileSize}
                fill={tileColor}
                stroke={silhouette ? tileColor : '#ffffff'}
                strokeWidth={silhouette ? 0.4 : 2}
              />
              {!silhouette && item.symbol && (
                <g transform={`translate(${x + tileSize * 0.22}, ${y + tileSize * 0.22}) scale(${tileSize * 0.0056})`}>
                  {renderBaseShape(item.symbol, {
                    fillColor: '#ffffff',
                    strokeColor: '#ffffff',
                    strokeWidth: 3,
                    dotted: false,
                  })}
                </g>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  if (kind === 'top_view' || kind === 'grid_marker') {
    const occupied = new Set((cells || []).map(([row, column]) => `${row},${column}`));
    const selected = Math.max(-1, Number(cell));
    const tileSize = 72 / gridSize;
    const offset = (100 - tileSize * gridSize) / 2;
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={kind === 'top_view' ? 'Üstten görünüş' : 'Değişen kare seçeneği'} className="select-none">
        {Array.from({ length: gridSize * gridSize }, (_, index) => {
          const row = Math.floor(index / gridSize);
          const column = index % gridSize;
          const x = offset + column * tileSize;
          const y = offset + row * tileSize;
          const isOccupied = occupied.has(`${row},${column}`);
          return (
            <g key={index}>
              <rect x={x} y={y} width={tileSize} height={tileSize} fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
              {kind === 'top_view' && isOccupied && (
                <rect x={x + 2} y={y + 2} width={tileSize - 4} height={tileSize - 4} rx="3" fill="#6366f1" stroke="#312e81" strokeWidth="2" />
              )}
              {kind === 'grid_marker' && index === selected && (
                <circle cx={x + tileSize / 2} cy={y + tileSize / 2} r={tileSize * 0.22} fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  if (kind === 'cube_net') {
    return (
      <svg width={size} height={size * 1.15} viewBox="0 0 120 150" role="img" aria-label="Renkli küp açınımı" className="select-none max-w-full h-auto">
        {(faces || []).map((face) => (
          <g key={face.id}>
            <rect
              x={15 + face.column * 30}
              y={15 + face.row * 30}
              width="28"
              height="28"
              rx="3"
              fill={resolveColor(face.color)}
              stroke="#1e293b"
              strokeWidth="2"
            />
            <text
              x={29 + face.column * 30}
              y={35 + face.row * 30}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill="white"
            >
              {face.symbol}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (kind === 'cube_faces') {
    const paintFace = (face, points, centerX, centerY) => (
      <g key={`${face?.id}-${centerX}-${centerY}`}>
        <polygon points={points} fill={resolveColor(face?.color)} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
        <text x={centerX} y={centerY} textAnchor="middle" dominantBaseline="middle" fontSize="17" fontWeight="bold" fill="white">
          {face?.symbol}
        </text>
      </g>
    );
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Üç yüzü görünen küp" className="select-none">
        {paintFace(top, '50,8 90,28 50,48 10,28', 50, 29)}
        {paintFace(front, '10,28 50,48 50,92 10,72', 30, 61)}
        {paintFace(right, '90,28 50,48 50,92 90,72', 70, 61)}
      </svg>
    );
  }

  if (kind === 'cube_stack') {
    const positions = stacks
      .flatMap((row, r) => row.map((height, c) => ({ r, c, height })))
      .sort((a, b) => a.r + a.c - (b.r + b.c));
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="İzometrik küp yığını" className="select-none max-w-full h-auto">
        <title>İzometrik küp yığını</title>
        {positions.flatMap(({ r, c, height }) =>
          Array.from({ length: height }, (_, layer) => {
            const cx = 50 + (c - r) * 12;
            const y = 48 + (r + c) * 6 - layer * 16;
            return (
              <g key={`${r}-${c}-${layer}`} stroke="#312e81" strokeWidth="1.2" strokeLinejoin="round">
                <polygon points={`${cx},${y - 8} ${cx + 12},${y - 2} ${cx},${y + 4} ${cx - 12},${y - 2}`} fill="#c7d2fe" />
                <polygon points={`${cx - 12},${y - 2} ${cx},${y + 4} ${cx},${y + 20} ${cx - 12},${y + 14}`} fill="#6366f1" />
                <polygon points={`${cx + 12},${y - 2} ${cx},${y + 4} ${cx},${y + 20} ${cx + 12},${y + 14}`} fill="#4338ca" />
              </g>
            );
          })
        )}
      </svg>
    );
  }

  if (kind === 'cube_projection') {
    return (
      <svg width={size} height={size * 0.62} viewBox="0 0 100 62" role="img" aria-label="Küp yığınının yandan görünümü" className="select-none">
        <title>Küp yığınının yandan görünümü</title>
        <line x1="12" y1="52" x2="88" y2="52" stroke="#94a3b8" strokeWidth="2" />
        {heights.map((height, column) =>
          Array.from({ length: height }, (_, layer) => (
            <rect
              key={`${column}-${layer}`}
              x={22 + column * 22}
              y={52 - (layer + 1) * 14}
              width="16"
              height="14"
              fill={layer % 2 === 0 ? '#6366f1' : '#818cf8'}
              stroke="#312e81"
              strokeWidth="1.5"
              rx="1"
            />
          ))
        )}
      </svg>
    );
  }

  // GELİŞTİRİLMİŞ: ÇOKLU KÂĞIT KATLAMA (tek dikey, tek yatay, çift, 2 delik, köşegen)
  if (kind === 'paper_fold') {
    const activeCuts = Array.isArray(cuts) && cuts.length > 0 ? cuts : cut ? [cut] : [{ row: 0, column: 0 }];

    if (foldType === 'single_v') {
      // Kâğıt dikey olarak ortadan katlanmış (sol yarı görünüyor: 4 satır x 2 sütun)
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Tek dikey katlanmış kâğıt" className="select-none">
          <title>Tek dikey katlanmış kâğıt</title>
          <rect x="18" y="18" width="64" height="64" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
          <rect x="18" y="18" width="32" height="64" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="2.2" />
          <line x1="50" y1="14" x2="50" y2="86" stroke="#4f46e5" strokeWidth="2.5" strokeDasharray="4 3" />
          {activeCuts.map((pt, idx) => (
            <circle
              key={idx}
              cx={26 + (pt.column || 0) * 16}
              cy={26 + (pt.row || 0) * 16}
              r="4.5"
              fill="#fda4af"
              stroke="#be123c"
              strokeWidth="2"
            />
          ))}
          <path d="M56 50h18m0 0-5-5m5 5-5 5" stroke="#4f46e5" strokeWidth="2.2" fill="none" />
        </svg>
      );
    }

    if (foldType === 'single_h') {
      // Kâğıt yatay olarak ortadan katlanmış (üst yarı görünüyor: 2 satır x 4 sütun)
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Tek yatay katlanmış kâğıt" className="select-none">
          <title>Tek yatay katlanmış kâğıt</title>
          <rect x="18" y="18" width="64" height="64" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
          <rect x="18" y="18" width="64" height="32" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="2.2" />
          <line x1="14" y1="50" x2="86" y2="50" stroke="#4f46e5" strokeWidth="2.5" strokeDasharray="4 3" />
          {activeCuts.map((pt, idx) => (
            <circle
              key={idx}
              cx={26 + (pt.column || 0) * 16}
              cy={26 + (pt.row || 0) * 16}
              r="4.5"
              fill="#fda4af"
              stroke="#be123c"
              strokeWidth="2"
            />
          ))}
          <path d="M50 56v18m0 0-5-5m5 5 5-5" stroke="#4f46e5" strokeWidth="2.2" fill="none" />
        </svg>
      );
    }

    if (foldType === 'diagonal') {
      // Kâğıt sol-üstten sağ-alta köşegen boyunca katlanmış (üst-sağ üçgen görünüyor)
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Köşegen katlanmış kâğıt" className="select-none">
          <title>Köşegen katlanmış kâğıt</title>
          <rect x="18" y="18" width="64" height="64" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
          <polygon points="18,18 82,18 82,82" fill="#ffffff" stroke="#334155" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="16" y1="16" x2="84" y2="84" stroke="#4f46e5" strokeWidth="2.5" strokeDasharray="4 3" />
          {activeCuts.map((pt, idx) => (
            <circle
              key={idx}
              cx={26 + (pt.column || 0) * 16}
              cy={26 + (pt.row || 0) * 16}
              r="4.5"
              fill="#fda4af"
              stroke="#be123c"
              strokeWidth="2"
            />
          ))}
          <path d="M40 60l-12 12m0 0h7m-7 0v-7" stroke="#4f46e5" strokeWidth="2.2" fill="none" />
        </svg>
      );
    }

    // Varsayılan: 2 kez (dikey + yatay) dörde katlanmış kâğıt (sol-üst 2x2 kare)
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Dörde katlanmış kâğıt ve delik" className="select-none">
        <title>Dörde katlanmış kâğıt ve delik</title>
        <rect x="18" y="18" width="64" height="64" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
        <rect x="18" y="18" width="32" height="32" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="2.2" />
        <path d="M50 14V86M14 50H86" stroke="#4f46e5" strokeWidth="2.2" strokeDasharray="4 3" />
        {activeCuts.map((pt, idx) => (
          <circle
            key={idx}
            cx={26 + (pt.column || 0) * 16}
            cy={26 + (pt.row || 0) * 16}
            r="4.5"
            fill="#fda4af"
            stroke="#be123c"
            strokeWidth="2"
          />
        ))}
        <path d="M58 66h18m0 0-5-5m5 5-5 5" stroke="#4f46e5" strokeWidth="2" fill="none" />
      </svg>
    );
  }

  if (kind === 'paper_holes') {
    const holeSet = new Set(holes.map(([row, column]) => `${row},${column}`));
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Açılmış kâğıttaki delik deseni" className="select-none">
        <title>Açılmış kâğıttaki delik deseni</title>
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 4 }, (_, column) => {
            const x = 18 + column * 16;
            const y = 18 + row * 16;
            const hasHole = holeSet.has(`${row},${column}`);
            return (
              <g key={`${row}-${column}`}>
                <rect x={x} y={y} width="14" height="14" rx="2" fill="#f8fafc" stroke="#cbd5e1" />
                {hasHole && <circle cx={x + 7} cy={y + 7} r="4" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2" />}
              </g>
            );
          })
        )}
      </svg>
    );
  }

  // 1. DİLİM BOYAMA (4 ÇEYREKLİ DAİRE)
  if (kind === 'quad') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className="select-none" aria-hidden="true">
        <circle cx="50" cy="50" r="38" fill="#ffffff" stroke="#334155" strokeWidth="3.5" />
        {slices.map((idx) => (
          <path key={idx} d={QUAD_PATHS[idx]} fill={mainColor} />
        ))}
        <line x1="50" y1="12" x2="50" y2="88" stroke="#334155" strokeWidth="3" />
        <line x1="12" y1="50" x2="88" y2="50" stroke="#334155" strokeWidth="3" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="#334155" strokeWidth="3.5" />
      </svg>
    );
  }

  // 2. HÜCRE İÇİ KONUM HAREKETİ (3x3 NOKTA IZGARASI)
  if (kind === 'dots3x3') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className="select-none" aria-hidden="true">
        <rect x="8" y="8" width="84" height="84" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <circle key={`${r}-${c}`} cx={DOT_COORDS[c]} cy={DOT_COORDS[r]} r="4" fill="#e2e8f0" />
          ))
        )}
        {dots.map((d, i) => {
          const r = Math.floor(d.idx / 3);
          const c = d.idx % 3;
          return (
            <circle
              key={`${d.idx}-${i}`}
              cx={DOT_COORDS[c]}
              cy={DOT_COORDS[r]}
              r="10.5"
              fill={resolveColor(d.color || mainColor)}
            />
          );
        })}
      </svg>
    );
  }

  // 3. BİRLEŞTİRME VE SİLME (TOPLAMA / XOR ÇİZGİ MATRİSİ)
  if (kind === 'segments') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className="select-none" aria-hidden="true">
        <rect
          x="18"
          y="18"
          width="64"
          height="64"
          fill="#ffffff"
          stroke="#e2e8f0"
          strokeWidth="2.5"
          strokeDasharray="5 5"
        />
        {segs.map((name) => {
          const coords = SEGMENT_COORDS[name];
          if (!coords) return null;
          return (
            <line
              key={name}
              x1={coords[0]}
              y1={coords[1]}
              x2={coords[2]}
              y2={coords[3]}
              stroke={mainColor}
              strokeWidth="8"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
    );
  }

  // 4. STANDART ŞEKİL (ADET, BOYUT, DÖNDÜRME, İÇ İÇE, RAVEN TARAMA VE YARI DOLGU)
  const stripeId = `shape-stripe-${uid}`;
  const halfId = `shape-half-${uid}`;
  const isOutline = fill === 'outline' || Boolean(innerShape);
  const isDotted = !innerShape && (fill === 'dotted' || fill === 'dot');
  const isStriped = !innerShape && fill === 'striped';
  const isHalf = !innerShape && fill === 'half';
  const fillColor = isOutline
    ? innerShape
      ? '#ffffff'
      : 'none'
    : isStriped
      ? `url(#${stripeId})`
      : mainColor;
  const strokeWidth = isOutline ? 8 : isStriped || isHalf ? 6 : 3;
  const scaleFactor = scale === 'sm' ? 0.52 : scale === 'lg' ? 1.0 : 0.78;

  const positionsByCount = {
    1: [{ cx: 50, cy: 50, s: scaleFactor }],
    2: [
      { cx: 29, cy: 50, s: 0.44 },
      { cx: 71, cy: 50, s: 0.44 },
    ],
    3: [
      { cx: 50, cy: 27, s: 0.37 },
      { cx: 27, cy: 71, s: 0.37 },
      { cx: 73, cy: 71, s: 0.37 },
    ],
  };

  const placements = positionsByCount[count] || positionsByCount[1];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="overflow-visible select-none"
      aria-hidden="true"
    >
      <defs>
        {isStriped && (
          <pattern id={stripeId} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="12" height="12" fill="#ffffff" />
            <line x1="0" y1="0" x2="0" y2="12" stroke={mainColor} strokeWidth="5.2" />
          </pattern>
        )}
        {isHalf && (
          <clipPath id={halfId}>
            <rect x="0" y="0" width="50" height="100" />
          </clipPath>
        )}
      </defs>

      {placements.map((pos, idx) => (
        <g
          key={idx}
          transform={`translate(${pos.cx}, ${pos.cy}) scale(${pos.s * (flipX ? -1 : 1)}, ${pos.s * (flipY ? -1 : 1)}) rotate(${rotation}) translate(-50, -50)`}
        >
          {renderBaseShape(shape, {
            fillColor,
            strokeColor: mainColor,
            strokeWidth: count > 1 ? 7 : strokeWidth,
            dotted: isDotted,
            halfClipId: isHalf ? halfId : null,
          })}
        </g>
      ))}

      {innerShape && count === 1 && (
        <g transform={`translate(50, 50) scale(${scaleFactor * 0.44}) translate(-50, -50)`}>
          {renderBaseShape(innerShape, {
            fillColor: resolveColor(innerColor || mainColor),
            strokeColor: resolveColor(innerColor || mainColor),
            strokeWidth: 4,
            dotted: false,
          })}
        </g>
      )}
    </svg>
  );
}