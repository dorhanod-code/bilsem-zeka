import { FigureGroundSvg, PictogramSvg } from './PictogramSvg';

const COLOR_MAP = {
  blue: '#2563eb',
  red: '#dc2626',
  green: '#16a34a',
  orange: '#ea580c',
  amber: '#f59e0b',
  purple: '#9333ea',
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

function renderBaseShape(shape, { fillColor, strokeColor, strokeWidth, dotted }) {
  const dot = dotted ? (
    <circle cx="50" cy="50" r="11" fill="#ffffff" stroke={strokeColor} strokeWidth="3" />
  ) : null;

  switch (shape) {
    case 'circle':
      return (
        <>
          <circle cx="50" cy="50" r="36" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />
          {dot}
        </>
      );
    case 'square':
      return (
        <>
          <rect
            x="16"
            y="16"
            width="68"
            height="68"
            rx="10"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
          {dot}
        </>
      );
    case 'triangle':
      return (
        <>
          <polygon
            points="50,12 88,82 12,82"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          {dotted && <circle cx="50" cy="60" r="9" fill="#ffffff" stroke={strokeColor} strokeWidth="3" />}
        </>
      );
    case 'diamond':
      return (
        <>
          <polygon
            points="50,10 90,50 50,90 10,50"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          {dot}
        </>
      );
    case 'star':
      return (
        <>
          <polygon
            points="50,10 61,36 89,38 67,56 74,84 50,69 26,84 33,56 11,38 39,36"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          {dotted && <circle cx="50" cy="52" r="8" fill="#ffffff" stroke={strokeColor} strokeWidth="2.5" />}
        </>
      );
    case 'arrow':
      return (
        <>
          <polygon
            points="50,10 86,46 66,46 66,88 34,88 34,46 14,46"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          {dotted && <circle cx="50" cy="54" r="8" fill="#ffffff" stroke={strokeColor} strokeWidth="2.5" />}
        </>
      );
    case 'hexagon':
      return (
        <>
          <polygon
            points="50,10 86,30 86,70 50,90 14,70 14,30"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          {dot}
        </>
      );
    default:
      return <circle cx="50" cy="50" r="34" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />;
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
  wireframe = false,
  layers = [],
}) {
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
      <svg width={size} height={size * 1.15} viewBox="0 0 120 150" role="img" aria-label="Renkli küp açınımı" className="select-none">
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
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="İzometrik küp yığını" className="select-none">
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

  if (kind === 'paper_fold') {
    const x = 40 + (cut?.column || 0) * 20;
    const y = 40 + (cut?.row || 0) * 20;
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Katlanmış kâğıt ve delik" className="select-none">
        <title>Katlanmış kâğıt ve delik</title>
        <rect x="25" y="35" width="40" height="40" rx="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="30" y="30" width="40" height="40" rx="3" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
        <path d="M70 30V70M30 70H70" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx={x} cy={y} r="5" fill="#fda4af" stroke="#be123c" strokeWidth="2" />
        <path d="M78 52h14m0 0-5-5m5 5-5 5" stroke="#4f46e5" strokeWidth="2" fill="none" />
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
                {hasHole && <circle cx={x + 7} cy={y + 7} r="4" fill="white" stroke="#e11d48" strokeWidth="2" />}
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

  // 4. STANDART ŞEKİL (ADET, BOYUT, DÖNDÜRME, İÇ İÇE)
  const isOutline = fill === 'outline' || Boolean(innerShape);
  const isDotted = !innerShape && (fill === 'dotted' || fill === 'dot');
  const fillColor = isOutline ? (innerShape ? '#ffffff' : 'none') : mainColor;
  const strokeWidth = isOutline ? 8 : 3;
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
      {placements.map((pos, idx) => (
        <g
          key={idx}
          transform={`translate(${pos.cx}, ${pos.cy}) scale(${pos.s}) rotate(${rotation}) translate(-50, -50)`}
        >
          {renderBaseShape(shape, {
            fillColor,
            strokeColor: mainColor,
            strokeWidth: count > 1 ? 7 : strokeWidth,
            dotted: isDotted,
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