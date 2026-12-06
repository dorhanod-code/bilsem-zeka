// Okumasız MEB BİLSEM soruları için özgün vektörel (SVG) çocuk dostu piktogram kütüphanesi.
// Her nesne hem tam renkli hem de "silhouette" (tam siyah gölge) veya "wireframe" (şekil-zemin) modunda çizilebilir.

function getFill(color, silhouette, wireframe) {
  if (silhouette) return '#0f172a';
  if (wireframe) return 'none';
  return color;
}

function getStroke(color, silhouette, wireframe, fallback = '#1e293b') {
  if (silhouette) return '#0f172a';
  if (wireframe) return color || '#1e293b';
  return fallback;
}

function renderPictogramPaths(id, { silhouette = false, wireframe = false, strokeColor = '#1e293b' } = {}) {
  const f = (c) => getFill(c, silhouette, wireframe);
  const s = (c = '#1e293b') => getStroke(strokeColor, silhouette, wireframe, c);
  const sw = wireframe ? 3.2 : silhouette ? 1.2 : 2.2;
  const detail = !silhouette && !wireframe;

  switch (id) {
    case 'bird':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="48" cy="58" rx="22" ry="15" fill={f('#38bdf8')} stroke={s()} strokeWidth={sw} />
          <circle cx="67" cy="40" r="12" fill={f('#38bdf8')} stroke={s()} strokeWidth={sw} />
          <polygon points="78,37 91,41 78,45" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          <polygon points="27,54 12,44 16,60 11,66 29,64" fill={f('#0284c7')} stroke={s()} strokeWidth={sw} />
          <path d="M40,56 Q52,44 62,58 Q50,65 40,56 Z" fill={f('#0ea5e9')} stroke={s()} strokeWidth={sw} />
          <path d="M45,73 L43,84 M53,73 L56,84" stroke={s('#d97706')} strokeWidth={sw + 0.5} fill="none" />
          {detail && <circle cx="70" cy="38" r="2.4" fill="#0f172a" />}
        </g>
      );

    case 'bee':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="44" cy="36" rx="11" ry="14" transform="rotate(-22 44 36)" fill={f('#e0f2fe')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="58" cy="36" rx="10" ry="13" transform="rotate(18 58 36)" fill={f('#e0f2fe')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="50" cy="58" rx="22" ry="15" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          <polygon points="28,58 18,54 18,62" fill={f('#0f172a')} stroke={s()} strokeWidth={sw} />
          <circle cx="72" cy="56" r="10" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
          <path d="M75,47 Q80,38 85,40 M70,47 Q73,37 78,36" stroke={s()} strokeWidth={sw} fill="none" />
          {detail && (
            <>
              <rect x="38" y="44" width="6" height="28" rx="2" fill="#1e293b" />
              <rect x="50" y="43" width="6" height="30" rx="2" fill="#1e293b" />
              <circle cx="76" cy="54" r="2" fill="#ffffff" />
            </>
          )}
        </g>
      );

    case 'fish':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="28,50 10,32 15,50 10,68" fill={f('#fb923c')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="56" cy="50" rx="28" ry="18" fill={f('#f97316')} stroke={s()} strokeWidth={sw} />
          <path d="M46,33 Q55,20 65,33" fill={f('#fdba74')} stroke={s()} strokeWidth={sw} />
          <path d="M48,67 Q55,77 63,67" fill={f('#fdba74')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <path d="M56,36 Q48,50 56,64" fill="none" stroke="#fff7ed" strokeWidth="3" />
              <circle cx="71" cy="46" r="3" fill="#0f172a" />
              <circle cx="72" cy="45" r="1" fill="#ffffff" />
            </>
          )}
        </g>
      );

    case 'cat':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M24,74 Q12,60 18,46 Q24,38 30,45" fill="none" stroke={s('#f97316')} strokeWidth={wireframe ? 3.2 : 6} />
          <ellipse cx="48" cy="68" rx="20" ry="15" fill={f('#fb923c')} stroke={s()} strokeWidth={sw} />
          <circle cx="62" cy="42" r="15" fill={f('#fb923c')} stroke={s()} strokeWidth={sw} />
          <polygon points="50,32 53,16 61,28" fill={f('#fb923c')} stroke={s()} strokeWidth={sw} />
          <polygon points="65,28 74,16 76,33" fill={f('#fb923c')} stroke={s()} strokeWidth={sw} />
          <rect x="37" y="75" width="7" height="12" rx="3" fill={f('#ea580c')} stroke={s()} strokeWidth={sw} />
          <rect x="55" y="75" width="7" height="12" rx="3" fill={f('#ea580c')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="57" cy="40" r="2.2" fill="#0f172a" />
              <circle cx="68" cy="40" r="2.2" fill="#0f172a" />
              <polygon points="60,44 65,44 62.5,47" fill="#f43f5e" />
            </>
          )}
        </g>
      );

    case 'dog':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M24,62 Q14,50 18,42" fill="none" stroke={s('#92400e')} strokeWidth={wireframe ? 3.2 : 5} />
          <rect x="24" y="54" width="38" height="22" rx="10" fill={f('#d97706')} stroke={s()} strokeWidth={sw} />
          <circle cx="66" cy="42" r="14" fill={f('#d97706')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="55" cy="46" rx="5" ry="11" fill={f('#92400e')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="79" cy="46" rx="8" ry="6" fill={f('#fde68a')} stroke={s()} strokeWidth={sw} />
          <rect x="29" y="72" width="7" height="14" rx="3" fill={f('#b45309')} stroke={s()} strokeWidth={sw} />
          <rect x="50" y="72" width="7" height="14" rx="3" fill={f('#b45309')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="67" cy="39" r="2.3" fill="#0f172a" />
              <circle cx="84" cy="44" r="3" fill="#1e293b" />
            </>
          )}
        </g>
      );

    case 'rabbit':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="54" cy="22" rx="5" ry="15" transform="rotate(-10 54 22)" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="66" cy="22" rx="5" ry="15" transform="rotate(12 66 22)" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <circle cx="24" cy="68" r="7" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="46" cy="67" rx="20" ry="16" fill={f('#f1f5f9')} stroke={s()} strokeWidth={sw} />
          <circle cx="62" cy="46" r="14" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="56" cy="82" rx="10" ry="5" fill={f('#e2e8f0')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <ellipse cx="54" cy="22" rx="2.2" ry="9" transform="rotate(-10 54 22)" fill="#fda4af" />
              <ellipse cx="66" cy="22" rx="2.2" ry="9" transform="rotate(12 66 22)" fill="#fda4af" />
              <circle cx="66" cy="44" r="2.4" fill="#0f172a" />
              <circle cx="74" cy="48" r="2.2" fill="#f43f5e" />
            </>
          )}
        </g>
      );

    case 'duck':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M22,60 Q22,78 52,78 Q74,78 72,62 Q70,54 58,54 L36,54 Q26,54 18,46 Z" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          <circle cx="64" cy="38" r="13" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          <path d="M75,35 Q90,36 88,42 Q80,45 74,43 Z" fill={f('#f97316')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <path d="M40,62 Q52,58 58,68" fill="none" stroke="#eab308" strokeWidth="3" />
              <circle cx="68" cy="35" r="2.4" fill="#0f172a" />
            </>
          )}
        </g>
      );

    case 'elephant':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="44" cy="56" rx="24" ry="18" fill={f('#94a3b8')} stroke={s()} strokeWidth={sw} />
          <circle cx="68" cy="44" r="14" fill={f('#94a3b8')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="59" cy="44" rx="9" ry="13" fill={f('#cbd5e1')} stroke={s()} strokeWidth={sw} />
          <path d="M80,44 Q90,48 88,62 Q86,68 80,66" fill="none" stroke={s('#94a3b8')} strokeWidth={wireframe ? 3.2 : 7} />
          <rect x="28" y="68" width="9" height="17" rx="3" fill={f('#64748b')} stroke={s()} strokeWidth={sw} />
          <rect x="52" y="68" width="9" height="17" rx="3" fill={f('#64748b')} stroke={s()} strokeWidth={sw} />
          <path d="M20,56 Q14,62 16,68" fill="none" stroke={s()} strokeWidth={sw} />
          {detail && <circle cx="72" cy="41" r="2.3" fill="#0f172a" />}
        </g>
      );

    case 'butterfly':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="32" cy="40" rx="18" ry="14" transform="rotate(-20 32 40)" fill={f('#a855f7')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="68" cy="40" rx="18" ry="14" transform="rotate(20 68 40)" fill={f('#a855f7')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="35" cy="64" rx="13" ry="11" transform="rotate(18 35 64)" fill={f('#ec4899')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="65" cy="64" rx="13" ry="11" transform="rotate(-18 65 64)" fill={f('#ec4899')} stroke={s()} strokeWidth={sw} />
          <rect x="46" y="32" width="8" height="42" rx="4" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
          <path d="M48,33 Q40,20 35,22 M52,33 Q60,20 65,22" fill="none" stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="30" cy="39" r="5" fill="#fde047" />
              <circle cx="70" cy="39" r="5" fill="#fde047" />
            </>
          )}
        </g>
      );

    case 'caterpillar':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="22" cy="64" r="10" fill={f('#4ade80')} stroke={s()} strokeWidth={sw} />
          <circle cx="38" cy="58" r="11" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <circle cx="55" cy="62" r="11" fill={f('#4ade80')} stroke={s()} strokeWidth={sw} />
          <circle cx="72" cy="52" r="13" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
          <path d="M70,40 Q66,28 60,30 M76,40 Q82,28 87,31" fill="none" stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="76" cy="49" r="2.5" fill="#0f172a" />
              <path d="M72,56 Q77,60 81,55" fill="none" stroke="#0f172a" strokeWidth="2" />
            </>
          )}
        </g>
      );

    case 'cocoon':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M16,24 Q50,28 84,20" fill="none" stroke={s('#78350f')} strokeWidth={wireframe ? 3.2 : 5} />
          <line x1="50" y1="25" x2="50" y2="36" stroke={s()} strokeWidth={sw} />
          <ellipse cx="50" cy="58" rx="16" ry="24" fill={f('#d97706')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <path d="M36,50 Q50,55 64,50" fill="none" stroke="#92400e" strokeWidth="2" />
              <path d="M35,62 Q50,67 65,62" fill="none" stroke="#92400e" strokeWidth="2" />
              <path d="M40,72 Q50,76 60,72" fill="none" stroke="#92400e" strokeWidth="2" />
            </>
          )}
        </g>
      );

    case 'apple':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50,32 C34,24 18,36 20,56 C22,76 38,86 50,80 C62,86 78,76 80,56 C82,36 66,24 50,32 Z" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <path d="M50,31 Q52,18 58,15" fill="none" stroke={s('#78350f')} strokeWidth={sw + 1} />
          <path d="M53,24 Q68,14 72,24 Q62,30 53,24 Z" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          {detail && <path d="M31,45 Q28,55 32,63" fill="none" stroke="#fca5a5" strokeWidth="3.5" />}
        </g>
      );

    case 'apple_half':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50,30 C30,24 18,38 20,58 C22,76 38,86 50,80 C62,86 78,76 80,58 C82,38 70,24 50,30 Z" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          {!silhouette && (
            <path d="M50,34 C34,29 24,41 26,58 C28,72 40,80 50,75 C60,80 72,72 74,58 C76,41 66,29 50,34 Z" fill={f('#fef9c3')} stroke={s()} strokeWidth={1.6} />
          )}
          <path d="M50,30 L50,18" stroke={s('#78350f')} strokeWidth={sw + 0.8} />
          {detail && (
            <>
              <ellipse cx="44" cy="56" rx="2.6" ry="4.5" transform="rotate(-15 44 56)" fill="#451a03" />
              <ellipse cx="56" cy="56" rx="2.6" ry="4.5" transform="rotate(15 56 56)" fill="#451a03" />
            </>
          )}
        </g>
      );

    case 'orange':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="50" cy="56" r="28" fill={f('#f97316')} stroke={s()} strokeWidth={sw} />
          <path d="M50,28 L50,18" stroke={s('#78350f')} strokeWidth={sw + 0.8} />
          <path d="M51,23 Q66,14 70,24 Q60,29 51,23 Z" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="38" cy="46" r="2" fill="#fdba74" />
              <circle cx="44" cy="40" r="1.5" fill="#fdba74" />
              <circle cx="34" cy="54" r="1.5" fill="#fdba74" />
            </>
          )}
        </g>
      );

    case 'orange_half':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M18,54 A32,32 0 0,0 82,54 Z" fill={f('#f97316')} stroke={s()} strokeWidth={sw} />
          {!silhouette && (
            <path d="M24,54 A26,26 0 0,0 76,54 Z" fill={f('#fde047')} stroke={s()} strokeWidth={1.6} />
          )}
          {detail && (
            <>
              <line x1="50" y1="54" x2="50" y2="80" stroke="#f97316" strokeWidth="2.5" />
              <line x1="50" y1="54" x2="32" y2="72" stroke="#f97316" strokeWidth="2.5" />
              <line x1="50" y1="54" x2="68" y2="72" stroke="#f97316" strokeWidth="2.5" />
            </>
          )}
        </g>
      );

    case 'pear':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50,26 C40,26 36,38 34,48 C26,56 26,82 50,84 C74,82 74,56 66,48 C64,38 60,26 50,26 Z" fill={f('#84cc16')} stroke={s()} strokeWidth={sw} />
          <path d="M50,26 Q52,16 58,14" fill="none" stroke={s('#78350f')} strokeWidth={sw + 0.8} />
          <path d="M51,20 Q65,12 68,22 Q59,26 51,20 Z" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'banana':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M22,68 C42,84 74,72 82,36 C84,28 78,24 74,28 C66,54 46,64 26,58 C20,56 18,64 22,68 Z" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          {detail && <path d="M77,26 L82,22" stroke="#78350f" strokeWidth="4" />}
        </g>
      );

    case 'cherry':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M36,62 Q42,32 54,20 Q60,36 66,62" fill="none" stroke={s('#15803d')} strokeWidth={sw + 0.8} />
          <path d="M54,20 Q70,16 74,26 Q62,30 54,20 Z" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <circle cx="34" cy="68" r="14" fill={f('#dc2626')} stroke={s()} strokeWidth={sw} />
          <circle cx="66" cy="70" r="14" fill={f('#e11d48')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="29" cy="64" r="3" fill="#fca5a5" />
              <circle cx="61" cy="66" r="3" fill="#fda4af" />
            </>
          )}
        </g>
      );

    case 'carrot':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M64,34 L82,18 M68,38 L86,32 M60,30 L68,14" stroke={s('#16a34a')} strokeWidth={wireframe ? 3.2 : 5} />
          <path d="M58,28 C68,32 72,42 66,50 L24,84 C20,86 16,82 18,78 L50,34 C53,30 55,27 58,28 Z" fill={f('#f97316')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <line x1="48" y1="44" x2="56" y2="50" stroke="#c2410c" strokeWidth="2.5" />
              <line x1="36" y1="58" x2="43" y2="63" stroke="#c2410c" strokeWidth="2.5" />
            </>
          )}
        </g>
      );

    case 'broccoli':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="42" y="54" width="16" height="30" rx="5" fill={f('#86efac')} stroke={s()} strokeWidth={sw} />
          <circle cx="34" cy="44" r="15" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
          <circle cx="50" cy="34" r="16" fill={f('#15803d')} stroke={s()} strokeWidth={sw} />
          <circle cx="66" cy="44" r="15" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'nest':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="42" cy="48" rx="7" ry="9" fill={f('#bae6fd')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="58" cy="48" rx="7" ry="9" fill={f('#bae6fd')} stroke={s()} strokeWidth={sw} />
          <path d="M16,52 C18,78 82,78 84,52 Z" fill={f('#92400e')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <path d="M24,60 Q50,68 76,60" fill="none" stroke="#d97706" strokeWidth="2.5" />
              <path d="M28,68 Q50,74 72,68" fill="none" stroke="#78350f" strokeWidth="2.5" />
            </>
          )}
        </g>
      );

    case 'hive':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="26" y="24" width="48" height="14" rx="7" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          <rect x="20" y="38" width="60" height="16" rx="8" fill={f('#fbbf24')} stroke={s()} strokeWidth={sw} />
          <rect x="22" y="54" width="56" height="16" rx="8" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          <rect x="30" y="70" width="40" height="12" rx="6" fill={f('#d97706')} stroke={s()} strokeWidth={sw} />
          <circle cx="50" cy="60" r="8" fill={f('#1e293b')} />
        </g>
      );

    case 'aquarium':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="50" cy="54" r="30" fill={f('#e0f2fe')} stroke={s()} strokeWidth={sw} />
          {!silhouette && (
            <path d="M22,56 Q36,50 50,56 T78,56 A28,28 0 0,1 22,56 Z" fill={f('#38bdf8')} />
          )}
          <rect x="32" y="20" width="36" height="8" rx="4" fill={f('#94a3b8')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="42" cy="64" r="3" fill="#ffffff" />
              <circle cx="58" cy="58" r="2.2" fill="#ffffff" />
            </>
          )}
        </g>
      );

    case 'sun':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="14"
              x2="50"
              y2="24"
              stroke={s('#f59e0b')}
              strokeWidth={wireframe ? 3.2 : 5}
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="20" fill={f('#facc15')} stroke={s('#d97706')} strokeWidth={sw} />
        </g>
      );

    case 'moon':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M62,20 A30,30 0 1,0 78,68 A22,22 0 1,1 62,20 Z" fill={f('#fde047')} stroke={s('#ca8a04')} strokeWidth={sw} />
          {detail && <circle cx="72" cy="34" r="3" fill="#facc15" />}
        </g>
      );

    case 'cloud':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M28,70 H74 A14,14 0 0,0 72,42 A18,18 0 0,0 38,38 A14,14 0 0,0 28,70 Z" fill={f('#e2e8f0')} stroke={s('#64748b')} strokeWidth={sw} />
        </g>
      );

    case 'raincloud':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M26,56 H74 A13,13 0 0,0 72,30 A16,16 0 0,0 40,27 A13,13 0 0,0 26,56 Z" fill={f('#94a3b8')} stroke={s('#475569')} strokeWidth={sw} />
          <line x1="36" y1="64" x2="32" y2="78" stroke={s('#0284c7')} strokeWidth={wireframe ? 3 : 4} />
          <line x1="50" y1="64" x2="46" y2="80" stroke={s('#0284c7')} strokeWidth={wireframe ? 3 : 4} />
          <line x1="64" y1="64" x2="60" y2="78" stroke={s('#0284c7')} strokeWidth={wireframe ? 3 : 4} />
        </g>
      );

    case 'umbrella':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M16,52 A34,34 0 0,1 84,52 Q72,46 62,52 Q50,46 38,52 Q28,46 16,52 Z" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <path d="M50,18 L50,76 A7,7 0 0,1 36,76" fill="none" stroke={s('#334155')} strokeWidth={wireframe ? 3.2 : 4.5} />
          {detail && <path d="M38,52 Q44,24 50,18 Q56,24 62,52" fill="none" stroke="#fecaca" strokeWidth="2.5" />}
        </g>
      );

    case 'seed':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M16,76 Q50,68 84,76 L84,86 L16,86 Z" fill={f('#a16207')} stroke={s()} strokeWidth={sw} />
          <path d="M50,36 C38,44 36,64 50,70 C64,64 62,44 50,36 Z" fill={f('#78350f')} stroke={s()} strokeWidth={sw} />
          {detail && <path d="M50,44 L50,62" stroke="#d97706" strokeWidth="2" />}
        </g>
      );

    case 'sprout':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M16,78 Q50,72 84,78 L84,86 L16,86 Z" fill={f('#a16207')} stroke={s()} strokeWidth={sw} />
          <path d="M50,76 L50,46" stroke={s('#16a34a')} strokeWidth={wireframe ? 3.2 : 5} />
          <path d="M50,52 Q30,36 28,50 Q38,60 50,52 Z" fill={f('#4ade80')} stroke={s()} strokeWidth={sw} />
          <path d="M50,48 Q70,32 72,46 Q62,56 50,48 Z" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'sapling':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M16,80 Q50,75 84,80 L84,86 L16,86 Z" fill={f('#a16207')} stroke={s()} strokeWidth={sw} />
          <rect x="46" y="42" width="8" height="38" rx="3" fill={f('#92400e')} stroke={s()} strokeWidth={sw} />
          <circle cx="50" cy="36" r="18" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <circle cx="38" cy="44" r="11" fill={f('#4ade80')} stroke={s()} strokeWidth={sw} />
          <circle cx="62" cy="44" r="11" fill={f('#4ade80')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'tree':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="42" y="54" width="16" height="32" rx="4" fill={f('#92400e')} stroke={s()} strokeWidth={sw} />
          <circle cx="32" cy="44" r="16" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
          <circle cx="68" cy="44" r="16" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
          <circle cx="50" cy="30" r="20" fill={f('#15803d')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="38" cy="40" r="4" fill="#ef4444" />
              <circle cx="60" cy="36" r="4" fill="#ef4444" />
              <circle cx="50" cy="48" r="4" fill="#ef4444" />
            </>
          )}
        </g>
      );

    case 'egg':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50,18 C32,24 24,50 28,68 C31,80 40,84 50,84 C60,84 69,80 72,68 C76,50 68,24 50,18 Z" fill={f('#fef3c7')} stroke={s('#92400e')} strokeWidth={sw} />
        </g>
      );

    case 'cracked_egg':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50,20 C33,26 25,50 29,68 C32,80 40,84 50,84 C60,84 68,80 71,68 C75,50 67,26 50,20 Z" fill={f('#fef3c7')} stroke={s('#92400e')} strokeWidth={sw} />
          <polyline points="29,52 40,46 48,56 58,44 71,54" fill="none" stroke={s('#78350f')} strokeWidth={sw + 0.8} />
        </g>
      );

    case 'chick':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="50" cy="54" r="22" fill={f('#fde047')} stroke={s()} strokeWidth={sw} />
          <polygon points="46,56 54,56 50,64" fill={f('#f97316')} stroke={s()} strokeWidth={sw} />
          <path d="M46,32 Q50,22 54,32" fill="none" stroke={s('#eab308')} strokeWidth={sw + 1} />
          <path d="M42,76 L40,86 M58,76 L60,86" stroke={s('#ea580c')} strokeWidth={sw + 0.5} />
          {detail && (
            <>
              <circle cx="42" cy="48" r="2.6" fill="#0f172a" />
              <circle cx="58" cy="48" r="2.6" fill="#0f172a" />
            </>
          )}
        </g>
      );

    case 'hen':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="46" cy="60" rx="24" ry="18" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <circle cx="68" cy="40" r="12" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <path d="M62,28 Q66,18 71,26 Q76,20 76,30" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <polygon points="79,38 90,41 79,45" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          <polygon points="24,54 12,44 16,62" fill={f('#e2e8f0')} stroke={s()} strokeWidth={sw} />
          <path d="M42,78 L40,88 M54,78 L56,88" stroke={s('#d97706')} strokeWidth={sw + 0.5} />
          {detail && <circle cx="71" cy="38" r="2.3" fill="#0f172a" />}
        </g>
      );

    case 'car':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M24,52 L34,32 H66 L76,52 Z" fill={f('#60a5fa')} stroke={s()} strokeWidth={sw} />
          <rect x="14" y="50" width="72" height="22" rx="7" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <circle cx="30" cy="74" r="9" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
          <circle cx="70" cy="74" r="9" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="30" cy="74" r="3.5" fill="#cbd5e1" />
              <circle cx="70" cy="74" r="3.5" fill="#cbd5e1" />
              <rect x="78" y="56" width="6" height="6" rx="2" fill="#fde047" />
            </>
          )}
        </g>
      );

    case 'bus':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="12" y="30" width="76" height="42" rx="8" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          {!silhouette && (
            <>
              <rect x="18" y="38" width="16" height="14" rx="2" fill={f('#bae6fd')} stroke={s()} strokeWidth={1.6} />
              <rect x="38" y="38" width="16" height="14" rx="2" fill={f('#bae6fd')} stroke={s()} strokeWidth={1.6} />
              <rect x="58" y="38" width="22" height="14" rx="2" fill={f('#bae6fd')} stroke={s()} strokeWidth={1.6} />
            </>
          )}
          <circle cx="28" cy="74" r="9" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
          <circle cx="72" cy="74" r="9" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'bicycle':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="26" cy="68" r="14" fill="none" stroke={s('#1e293b')} strokeWidth={wireframe ? 3.2 : 4} />
          <circle cx="74" cy="68" r="14" fill="none" stroke={s('#1e293b')} strokeWidth={wireframe ? 3.2 : 4} />
          <polyline points="26,68 44,44 66,44 74,68 48,68 44,44" fill="none" stroke={s('#2563eb')} strokeWidth={wireframe ? 3.2 : 4} />
          <line x1="38" y1="40" x2="50" y2="40" stroke={s('#0f172a')} strokeWidth={4} />
          <path d="M62,36 L70,36 L66,44" fill="none" stroke={s('#0f172a')} strokeWidth={3.5} />
        </g>
      );

    case 'ship':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <line x1="50" y1="18" x2="50" y2="62" stroke={s('#78350f')} strokeWidth={wireframe ? 3 : 4} />
          <polygon points="50,20 78,56 50,56" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <polygon points="48,26 24,56 48,56" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <polygon points="16,62 84,62 72,82 28,82" fill={f('#1d4ed8')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'airplane':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M16,56 L38,52 L56,22 L66,22 L56,52 L80,50 L88,56 L80,62 L56,60 L66,82 L56,82 L38,60 L16,60 Z" fill={f('#38bdf8')} stroke={s()} strokeWidth={sw} />
          <polygon points="16,56 12,42 22,42 26,54" fill={f('#0284c7')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'pencil':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="22,78 30,58 68,20 80,32 42,70" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          <polygon points="22,78 30,58 42,70" fill={f('#fde68a')} stroke={s()} strokeWidth={sw} />
          <polygon points="22,78 25,70 30,75" fill={f('#0f172a')} />
          <polygon points="68,20 76,12 88,24 80,32" fill={f('#f472b6')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'book':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="20" y="18" width="60" height="64" rx="6" fill={f('#2563eb')} stroke={s()} strokeWidth={sw} />
          {!silhouette && (
            <>
              <rect x="28" y="24" width="46" height="52" rx="3" fill={f('#eff6ff')} stroke={s()} strokeWidth={1.6} />
              <line x1="36" y1="38" x2="64" y2="38" stroke="#2563eb" strokeWidth="3" />
              <line x1="36" y1="50" x2="64" y2="50" stroke="#93c5fd" strokeWidth="3" />
              <line x1="36" y1="62" x2="54" y2="62" stroke="#93c5fd" strokeWidth="3" />
            </>
          )}
        </g>
      );

    case 'paintbrush':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="74,16 84,26 42,68 32,58" fill={f('#d97706')} stroke={s()} strokeWidth={sw} />
          <path d="M32,58 C20,62 16,74 18,84 C30,84 40,78 42,68 Z" fill={f('#ec4899')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'palette':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50,18 C24,18 14,38 18,58 C22,78 42,84 56,82 C66,80 66,68 58,64 C52,60 58,52 68,54 C80,56 86,44 82,32 C78,22 64,18 50,18 Z" fill={f('#fde68a')} stroke={s('#92400e')} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="34" cy="40" r="6" fill="#ef4444" />
              <circle cx="52" cy="32" r="6" fill="#2563eb" />
              <circle cx="68" cy="38" r="6" fill="#16a34a" />
              <circle cx="34" cy="60" r="6" fill="#a855f7" />
            </>
          )}
        </g>
      );

    case 'key':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="32" cy="50" r="16" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          {!silhouette && <circle cx="32" cy="50" r="6" fill="#ffffff" stroke={s()} strokeWidth={1.6} />}
          <rect x="46" y="45" width="38" height="10" rx="3" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          <rect x="64" y="55" width="7" height="12" rx="2" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          <rect x="76" y="55" width="7" height="9" rx="2" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'lock':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M34,44 V32 A16,16 0 0,1 66,32 V44" fill="none" stroke={s('#64748b')} strokeWidth={wireframe ? 3.2 : 7} />
          <rect x="24" y="44" width="52" height="40" rx="8" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="50" cy="61" r="5" fill="#1e293b" />
              <rect x="47.5" y="64" width="5" height="10" rx="2" fill="#1e293b" />
            </>
          )}
        </g>
      );

    case 'hat':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M24,62 A26,26 0 0,1 76,62 Z" fill={f('#0ea5e9')} stroke={s()} strokeWidth={sw} />
          <rect x="12" y="60" width="76" height="10" rx="5" fill={f('#0284c7')} stroke={s()} strokeWidth={sw} />
          {detail && <rect x="25" y="53" width="50" height="7" fill="#facc15" />}
        </g>
      );

    case 'shoe':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M20,42 H44 L54,56 H76 C84,56 88,64 86,74 H18 V44 Z" fill={f('#2563eb')} stroke={s()} strokeWidth={sw} />
          <rect x="18" y="70" width="68" height="8" rx="3" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          {detail && <line x1="48" y1="54" x2="58" y2="54" stroke="#ffffff" strokeWidth="3" />}
        </g>
      );

    case 'sock':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M38,18 H60 V54 L76,66 C82,72 78,84 68,84 H42 C34,84 32,76 34,68 L38,54 Z" fill={f('#ec4899')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <rect x="38" y="24" width="22" height="7" fill="#fde047" />
              <circle cx="71" cy="75" r="5" fill="#fbcfe8" />
            </>
          )}
        </g>
      );

    case 'glove':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M32,48 V24 A5,5 0 0,1 42,24 V44 V20 A5,5 0 0,1 52,20 V44 V22 A5,5 0 0,1 62,22 V44 V28 A5,5 0 0,1 72,28 V60 C72,74 62,82 48,82 H38 C28,82 22,72 20,62 L16,52 A5,5 0 0,1 25,46 L32,54 Z" fill={f('#10b981')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'tooth':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M30,24 C20,30 20,48 26,64 L32,82 C36,86 42,84 44,76 L50,64 L56,76 C58,84 64,86 68,82 L74,64 C80,48 80,30 70,24 C62,20 55,26 50,26 C45,26 38,20 30,24 Z" fill={f('#f8fafc')} stroke={s('#64748b')} strokeWidth={sw} />
        </g>
      );

    case 'toothbrush':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="16" y="48" width="68" height="12" rx="6" fill={f('#06b6d4')} stroke={s()} strokeWidth={sw} />
          <rect x="58" y="32" width="24" height="16" rx="3" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <line x1="64" y1="32" x2="64" y2="48" stroke="#94a3b8" strokeWidth="2" />
              <line x1="70" y1="32" x2="70" y2="48" stroke="#94a3b8" strokeWidth="2" />
              <line x1="76" y1="32" x2="76" y2="48" stroke="#94a3b8" strokeWidth="2" />
            </>
          )}
        </g>
      );

    case 'wheat':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <line x1="50" y1="84" x2="50" y2="20" stroke={s('#ca8a04')} strokeWidth={wireframe ? 3 : 4} />
          {[32, 46, 60].map((y) => (
            <g key={y}>
              <ellipse cx="40" cy={y} rx="9" ry="5" transform={`rotate(-30 40 ${y})`} fill={f('#facc15')} stroke={s('#a16207')} strokeWidth={sw} />
              <ellipse cx="60" cy={y} rx="9" ry="5" transform={`rotate(30 60 ${y})`} fill={f('#facc15')} stroke={s('#a16207')} strokeWidth={sw} />
            </g>
          ))}
        </g>
      );

    case 'dough':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M18,54 H82 L74,80 H26 Z" fill={f('#60a5fa')} stroke={s()} strokeWidth={sw} />
          <path d="M24,54 C26,32 74,32 76,54 Z" fill={f('#fef3c7')} stroke={s('#d97706')} strokeWidth={sw} />
        </g>
      );

    case 'bread':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M16,66 C16,42 32,32 50,32 C68,32 84,42 84,66 C84,74 78,78 70,78 H30 C22,78 16,74 16,66 Z" fill={f('#d97706')} stroke={s('#78350f')} strokeWidth={sw} />
          {detail && (
            <>
              <line x1="36" y1="42" x2="42" y2="54" stroke="#fef3c7" strokeWidth="3.5" />
              <line x1="50" y1="40" x2="56" y2="54" stroke="#fef3c7" strokeWidth="3.5" />
              <line x1="64" y1="42" x2="68" y2="54" stroke="#fef3c7" strokeWidth="3.5" />
            </>
          )}
        </g>
      );

    case 'glass_empty':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="28,22 72,22 64,82 36,82" fill={f('#f8fafc')} stroke={s('#475569')} strokeWidth={sw} />
        </g>
      );

    case 'glass_half':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="28,22 72,22 64,82 36,82" fill={f('#f8fafc')} stroke={s('#475569')} strokeWidth={sw} />
          {!silhouette && <polygon points="32,54 68,54 64,82 36,82" fill={f('#38bdf8')} />}
        </g>
      );

    case 'glass_full':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="28,22 72,22 64,82 36,82" fill={f('#38bdf8')} stroke={s('#0369a1')} strokeWidth={sw} />
          {detail && <line x1="33" y1="30" x2="67" y2="30" stroke="#bae6fd" strokeWidth="3" />}
        </g>
      );

    case 'snowman':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="50" cy="68" r="18" fill={f('#f8fafc')} stroke={s('#64748b')} strokeWidth={sw} />
          <circle cx="50" cy="40" r="13" fill={f('#f8fafc')} stroke={s('#64748b')} strokeWidth={sw} />
          <rect x="38" y="18" width="24" height="10" rx="2" fill={f('#1e293b')} />
          <rect x="32" y="26" width="36" height="4" rx="2" fill={f('#1e293b')} />
          <polygon points="50,40 62,42 50,44" fill={f('#f97316')} />
          {detail && (
            <>
              <circle cx="45" cy="37" r="2" fill="#0f172a" />
              <circle cx="54" cy="37" r="2" fill="#0f172a" />
              <circle cx="50" cy="62" r="2.2" fill="#0f172a" />
              <circle cx="50" cy="72" r="2.2" fill="#0f172a" />
            </>
          )}
        </g>
      );

    case 'house':
    default:
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="16,48 50,18 84,48" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <rect x="24" y="48" width="52" height="36" rx="3" fill={f('#fef3c7')} stroke={s()} strokeWidth={sw} />
          {!silhouette && (
            <>
              <rect x="42" y="60" width="16" height="24" rx="2" fill={f('#92400e')} stroke={s()} strokeWidth={1.6} />
              <rect x="29" y="56" width="10" height="10" rx="1" fill={f('#38bdf8')} stroke={s()} strokeWidth={1.4} />
              <rect x="61" y="56" width="10" height="10" rx="1" fill={f('#38bdf8')} stroke={s()} strokeWidth={1.4} />
            </>
          )}
        </g>
      );
  }
}

export function PictogramSvg({
  pictogram = 'apple',
  size = 76,
  silhouette = false,
  wireframe = false,
  strokeColor = '#1e293b',
  flipX = false,
  rotation = 0,
  label = '',
}) {
  const transforms = [];
  if (rotation) transforms.push(`rotate(${rotation} 50 50)`);
  if (flipX) transforms.push('translate(100 0) scale(-1 1)');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={label || pictogram}
      className="select-none shrink-0"
    >
      <g transform={transforms.join(' ')}>
        {renderPictogramPaths(pictogram, { silhouette, wireframe, strokeColor })}
      </g>
    </svg>
  );
}

/**
 * Şekil-Zemin (Figure-Ground / Gömülü Şekil) katmanlı kontur tahtası:
 * Birden fazla geometrik şekli veya piktogramı üst üste bindirerek BİLSEM algı testi oluşturur.
 */
export function FigureGroundSvg({ layers = [], size = 220 }) {
  const renderWireShape = (layer, idx) => {
    const stroke = layer.color || '#334155';
    const x = layer.dx || 0;
    const y = layer.dy || 0;
    const s = layer.scale || 1;
    const rot = layer.rotation || 0;
    const t = `translate(${50 + x} ${50 + y}) rotate(${rot}) scale(${s}) translate(-50 -50)`;

    if (layer.pictogram) {
      return (
        <g key={idx} transform={t} opacity="0.92">
          {renderPictogramPaths(layer.pictogram, { wireframe: true, strokeColor: stroke })}
        </g>
      );
    }

    switch (layer.shape) {
      case 'circle':
        return (
          <g key={idx} transform={t}>
            <circle cx="50" cy="50" r="32" fill="none" stroke={stroke} strokeWidth="3.5" />
          </g>
        );
      case 'square':
        return (
          <g key={idx} transform={t}>
            <rect x="20" y="20" width="60" height="60" rx="5" fill="none" stroke={stroke} strokeWidth="3.5" />
          </g>
        );
      case 'triangle':
        return (
          <g key={idx} transform={t}>
            <polygon points="50,14 86,80 14,80" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          </g>
        );
      case 'diamond':
        return (
          <g key={idx} transform={t}>
            <polygon points="50,12 88,50 50,88 12,50" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          </g>
        );
      case 'star':
        return (
          <g key={idx} transform={t}>
            <polygon
              points="50,12 60,36 86,38 66,55 72,82 50,68 28,82 34,55 14,38 40,36"
              fill="none"
              stroke={stroke}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'arrow':
        return (
          <g key={idx} transform={t}>
            <polygon
              points="50,12 84,46 65,46 65,86 35,86 35,46 16,46"
              fill="none"
              stroke={stroke}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'hexagon':
        return (
          <g key={idx} transform={t}>
            <polygon
              points="50,14 82,32 82,68 50,86 18,68 18,32"
              fill="none"
              stroke={stroke}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Üst üste binmiş gizli şekiller"
      className="select-none rounded-2xl bg-slate-50 border-2 border-slate-200 p-2"
    >
      {/* Hafif dikkat dağıtıcı arka ızgara çizgileri */}
      <line x1="10" y1="50" x2="90" y2="50" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="50" y1="10" x2="50" y2="90" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
      {layers.map(renderWireShape)}
    </svg>
  );
}
