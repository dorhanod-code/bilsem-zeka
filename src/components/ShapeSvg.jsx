const COLOR_MAP = {
  blue: '#2563eb',
  red: '#dc2626',
  green: '#16a34a',
  amber: '#d97706',
  purple: '#7c3aed',
};

export function ShapeSvg({ shape, color = 'blue', rotation = 0, fill = 'solid', size = 64 }) {
  const hex = COLOR_MAP[color] || COLOR_MAP.blue;
  const fillColor = fill === 'outline' ? '#ffffff' : hex;
  const strokeColor = fill === 'outline' ? hex : '#1e293b';
  const strokeWidth = fill === 'outline' ? 7 : 3;

  const renderShape = () => {
    switch (shape) {
      case 'circle':
        return <circle cx="50" cy="50" r="32" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />;
      case 'square':
        return <rect x="20" y="20" width="60" height="60" rx="8" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />;
      case 'triangle':
        return <polygon points="50,14 86,82 14,82" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} strokeLinejoin="round" />;
      case 'diamond':
        return <polygon points="50,12 86,50 50,88 14,50" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} strokeLinejoin="round" />;
      case 'star':
        return (
          <polygon
            points="50,12 61,38 89,38 66,56 75,84 50,67 25,84 34,56 11,38 39,38"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case 'arrow':
        return (
          <polygon
            points="50,12 84,48 64,48 64,86 36,86 36,48 16,48"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      default:
        return <circle cx="50" cy="50" r="30" fill={fillColor} stroke={strokeColor} strokeWidth={strokeWidth} />;
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="select-none shrink-0">
      <g transform={`rotate(${rotation} 50 50)`}>
        {renderShape()}
        {fill === 'dot' && (
          <circle cx="50" cy="54" r="9" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
        )}
      </g>
    </svg>
  );
}