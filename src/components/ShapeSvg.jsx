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
    default:
      return <circle cx="50" cy="50" r="34" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />;
  }
}

export function ShapeSvg({
  shape = 'circle',
  color = '#2563eb',
  rotation = 0,
  fill = 'solid',
  size = 72,
  count = 1,
  scale = 'md',
  innerShape = null,
  innerColor = null,
}) {
  const mainColor = resolveColor(color);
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