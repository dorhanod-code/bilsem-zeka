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

    case 'snowball':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="50" cy="52" r="28" fill={f('#e0f2fe')} stroke={s('#64748b')} strokeWidth={sw} />
          {detail && (
            <>
              <path d="M36 42 Q42 34 52 34" fill="none" stroke="#ffffff" strokeWidth="4" />
              <circle cx="62" cy="60" r="3" fill="#bae6fd" />
            </>
          )}
        </g>
      );

    case 'melted_snowman':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="50" cy="76" rx="36" ry="12" fill={f('#bae6fd')} stroke={s('#0284c7')} strokeWidth={sw} />
          <ellipse cx="48" cy="66" rx="18" ry="10" fill={f('#f8fafc')} stroke={s('#64748b')} strokeWidth={sw} />
          <rect x="28" y="48" width="22" height="9" rx="2" fill={f('#1e293b')} transform="rotate(-18 39 52)" />
          <rect x="23" y="56" width="32" height="4" rx="2" fill={f('#1e293b')} transform="rotate(-18 39 58)" />
          <polygon points="56,66 72,69 56,72" fill={f('#f97316')} />
          {detail && (
            <>
              <circle cx="43" cy="66" r="2" fill="#0f172a" />
              <circle cx="51" cy="68" r="2" fill="#0f172a" />
            </>
          )}
        </g>
      );

    case 'flower_bud':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 86 V48" fill="none" stroke={s('#16a34a')} strokeWidth={sw + 2} />
          <path d="M50 72 Q32 66 28 54 Q42 56 50 66 Z" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <path d="M50 68 Q68 62 72 50 Q58 52 50 62 Z" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <path d="M50 22 C64 30 64 50 50 52 C36 50 36 30 50 22 Z" fill={f('#f43f5e')} stroke={s()} strokeWidth={sw} />
          <path d="M40 48 Q50 56 60 48 Q50 40 40 48 Z" fill={f('#16a34a')} stroke={s()} strokeWidth={1.6} />
        </g>
      );

    case 'flower':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 88 V54" fill="none" stroke={s('#16a34a')} strokeWidth={sw + 2} />
          <path d="M50 74 Q32 68 28 58 Q42 60 50 68 Z" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <circle cx="50" cy="24" r="11" fill={f('#f43f5e')} stroke={s()} strokeWidth={sw} />
          <circle cx="66" cy="36" r="11" fill={f('#f43f5e')} stroke={s()} strokeWidth={sw} />
          <circle cx="60" cy="54" r="11" fill={f('#f43f5e')} stroke={s()} strokeWidth={sw} />
          <circle cx="40" cy="54" r="11" fill={f('#f43f5e')} stroke={s()} strokeWidth={sw} />
          <circle cx="34" cy="36" r="11" fill={f('#f43f5e')} stroke={s()} strokeWidth={sw} />
          <circle cx="50" cy="41" r="11" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'wilted_flower':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M36 86 Q34 42 54 34 Q68 30 68 48" fill="none" stroke={s('#65a30d')} strokeWidth={sw + 2} />
          <path d="M36 74 Q22 76 18 84 Q30 82 36 78 Z" fill={f('#a16207')} stroke={s()} strokeWidth={1.8} />
          <ellipse cx="68" cy="54" rx="12" ry="9" fill={f('#be123c')} stroke={s()} strokeWidth={sw} />
          <circle cx="68" cy="57" r="5" fill={f('#ca8a04')} stroke={s()} strokeWidth={1.6} />
          {detail && (
            <>
              <ellipse cx="52" cy="84" rx="5" ry="3" fill="#e11d48" />
              <ellipse cx="76" cy="82" rx="5" ry="3" fill="#e11d48" />
            </>
          )}
        </g>
      );

    case 'acorn':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 14 Q52 20 50 24" fill="none" stroke={s('#78350f')} strokeWidth={sw + 1} />
          <path d="M26 42 C26 68 38 84 50 86 C62 84 74 68 74 42 Z" fill={f('#d97706')} stroke={s()} strokeWidth={sw} />
          <path d="M22 42 C22 24 78 24 78 42 Z" fill={f('#78350f')} stroke={s()} strokeWidth={sw} />
          {detail && <path d="M30 34 H70 M36 28 H64" stroke="#b45309" strokeWidth="1.6" />}
        </g>
      );

    case 'cake_batter':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M20 48 H80 C78 74 68 82 50 82 C32 82 22 74 20 48 Z" fill={f('#38bdf8')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="50" cy="48" rx="28" ry="8" fill={f('#fef08a')} stroke={s()} strokeWidth={sw} />
          <path d="M58 46 L74 20" stroke={s('#92400e')} strokeWidth="4" />
          <ellipse cx="76" cy="18" rx="6" ry="4" fill={f('#d97706')} stroke={s()} strokeWidth={1.6} />
        </g>
      );

    case 'cake':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="20" y="46" width="60" height="36" rx="6" fill={f('#fde68a')} stroke={s()} strokeWidth={sw} />
          <path d="M20 52 Q30 62 40 52 Q50 62 60 52 Q70 62 80 52 V46 H20 Z" fill={f('#f472b6')} stroke={s()} strokeWidth={sw} />
          <rect x="47" y="26" width="6" height="20" rx="2" fill={f('#38bdf8')} stroke={s()} strokeWidth={1.6} />
          <path d="M50 14 C55 20 54 26 50 26 C46 26 45 20 50 14 Z" fill={f('#f59e0b')} stroke={s()} strokeWidth={1.5} />
          {detail && <circle cx="34" cy="44" r="4" fill="#ef4444" />}
          {detail && <circle cx="66" cy="44" r="4" fill="#ef4444" />}
        </g>
      );

    case 'cake_slice':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="18,46 82,46 82,78 18,78" fill={f('#fde68a')} stroke={s()} strokeWidth={sw} />
          <polygon points="18,46 56,28 82,46" fill={f('#f472b6')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <line x1="18" y1="62" x2="82" y2="62" stroke="#ec4899" strokeWidth="4" />
              <circle cx="54" cy="30" r="6" fill="#ef4444" stroke={s()} strokeWidth={1.6} />
            </>
          )}
        </g>
      );

    case 'milk_bottle':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M38 16 H62 V28 L70 42 V82 A6 6 0 0 1 64 88 H36 A6 6 0 0 1 30 82 V42 L38 28 Z" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <rect x="36" y="12" width="28" height="8" rx="3" fill={f('#2563eb')} stroke={s()} strokeWidth={1.8} />
          {detail && <rect x="30" y="52" width="40" height="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.6" />}
        </g>
      );

    case 'cheese':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="14,52 68,26 86,52" fill={f('#fde047')} stroke={s()} strokeWidth={sw} />
          <rect x="14" y="52" width="72" height="28" rx="4" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="32" cy="64" r="5" fill="#eab308" />
              <circle cx="56" cy="68" r="6" fill="#eab308" />
              <circle cx="72" cy="60" r="4" fill="#eab308" />
            </>
          )}
        </g>
      );

    case 'cow':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="50" cy="54" rx="28" ry="26" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="22" cy="40" rx="10" ry="6" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} transform="rotate(-20 22 40)" />
          <ellipse cx="78" cy="40" rx="10" ry="6" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} transform="rotate(20 78 40)" />
          <path d="M34 28 Q28 16 36 16" fill="none" stroke={s('#d97706')} strokeWidth="4" />
          <path d="M66 28 Q72 16 64 16" fill="none" stroke={s('#d97706')} strokeWidth="4" />
          <ellipse cx="50" cy="68" rx="22" ry="13" fill={f('#fbcfe8')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="38" cy="46" r="3.5" fill="#0f172a" />
              <circle cx="62" cy="46" r="3.5" fill="#0f172a" />
              <circle cx="42" cy="68" r="2.6" fill="#9d174d" />
              <circle cx="58" cy="68" r="2.6" fill="#9d174d" />
            </>
          )}
        </g>
      );

    case 'sheep':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="34" cy="46" r="16" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <circle cx="50" cy="36" r="17" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <circle cx="66" cy="46" r="16" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <circle cx="62" cy="62" r="15" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <circle cx="38" cy="62" r="15" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="50" cy="56" rx="14" ry="16" fill={f('#334155')} stroke={s()} strokeWidth={sw} />
          <line x1="38" y1="74" x2="38" y2="88" stroke={s('#334155')} strokeWidth="4" />
          <line x1="62" y1="74" x2="62" y2="88" stroke={s('#334155')} strokeWidth="4" />
          {detail && (
            <>
              <circle cx="45" cy="53" r="2.4" fill="#ffffff" />
              <circle cx="55" cy="53" r="2.4" fill="#ffffff" />
            </>
          )}
        </g>
      );

    case 'wool':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="48" cy="52" r="28" fill={f('#ec4899')} stroke={s()} strokeWidth={sw} />
          <path d="M74 62 Q86 68 84 80" fill="none" stroke={s('#ec4899')} strokeWidth="4" />
          {detail && (
            <>
              <path d="M26 42 Q48 26 70 42" fill="none" stroke="#fbcfe8" strokeWidth="2.5" />
              <path d="M22 56 Q48 40 74 56" fill="none" stroke="#fbcfe8" strokeWidth="2.5" />
              <path d="M32 72 Q52 54 68 32" fill="none" stroke="#be185d" strokeWidth="2.5" />
            </>
          )}
        </g>
      );

    case 'sweater':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M34 22 H66 L86 40 L76 52 L68 46 V82 H32 V46 L24 52 L14 40 Z" fill={f('#8b5cf6')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <path d="M34 46 L42 54 L50 46 L58 54 L66 46" fill="none" stroke="#fde047" strokeWidth="3.2" />
              <line x1="32" y1="72" x2="68" y2="72" stroke="#ddd6fe" strokeWidth="3" />
            </>
          )}
        </g>
      );

    case 'ice_cube':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="22" y="24" width="56" height="56" rx="12" fill={f('#bae6fd')} stroke={s('#0284c7')} strokeWidth={sw} />
          {detail && (
            <>
              <path d="M32 36 H48 M32 36 V50" fill="none" stroke="#ffffff" strokeWidth="4" />
              <path d="M56 66 H68 V54" fill="none" stroke="#7dd3fc" strokeWidth="3" />
            </>
          )}
        </g>
      );

    case 'water_drop':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 14 C50 14 78 48 78 64 A28 28 0 0 1 22 64 C22 48 50 14 50 14 Z" fill={f('#38bdf8')} stroke={s('#0369a1')} strokeWidth={sw} />
          {detail && <path d="M36 62 A14 14 0 0 0 46 76" fill="none" stroke="#ffffff" strokeWidth="3.5" />}
        </g>
      );

    case 'puddle':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M16 64 C16 50 34 46 50 50 C66 44 84 52 84 64 C84 78 66 84 48 80 C30 84 16 76 16 64 Z" fill={f('#38bdf8')} stroke={s('#0284c7')} strokeWidth={sw} />
          {detail && <ellipse cx="44" cy="64" rx="14" ry="5" fill="none" stroke="#e0f2fe" strokeWidth="2.5" />}
        </g>
      );

    case 'leaf_green':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M22 76 C22 36 52 18 82 20 C82 54 62 82 22 76 Z" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <path d="M20 78 L66 34" fill="none" stroke={s('#15803d')} strokeWidth="3" />
        </g>
      );

    case 'leaf_autumn':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M22 76 C22 36 52 18 82 20 C82 54 62 82 22 76 Z" fill={f('#ea580c')} stroke={s()} strokeWidth={sw} />
          <path d="M20 78 L66 34" fill="none" stroke={s('#9a3412')} strokeWidth="3" />
        </g>
      );

    case 'clock':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="50" cy="52" r="34" fill={f('#f8fafc')} stroke={s('#2563eb')} strokeWidth={sw + 2} />
          <line x1="50" y1="52" x2="50" y2="30" stroke={s('#1e293b')} strokeWidth="4" />
          <line x1="50" y1="52" x2="66" y2="56" stroke={s('#dc2626')} strokeWidth="3.5" />
          <circle cx="50" cy="52" r="4" fill={f('#1e293b')} />
        </g>
      );

    case 'scissors':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <line x1="36" y1="62" x2="76" y2="20" stroke={s('#475569')} strokeWidth="5" />
          <line x1="64" y1="62" x2="24" y2="20" stroke={s('#475569')} strokeWidth="5" />
          <circle cx="30" cy="70" r="12" fill="none" stroke={s('#dc2626')} strokeWidth="5" />
          <circle cx="70" cy="70" r="12" fill="none" stroke={s('#dc2626')} strokeWidth="5" />
          <circle cx="50" cy="46" r="3.5" fill={f('#94a3b8')} />
        </g>
      );

    case 'hammer':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="44" y="42" width="12" height="44" rx="4" fill={f('#d97706')} stroke={s()} strokeWidth={sw} />
          <path d="M24 22 H74 L82 32 L74 42 H24 Z" fill={f('#64748b')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'nail':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="30" y="18" width="40" height="10" rx="3" fill={f('#64748b')} stroke={s()} strokeWidth={sw} />
          <polygon points="44,28 56,28 53,76 50,86 47,76" fill={f('#94a3b8')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'guitar':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <line x1="58" y1="42" x2="82" y2="18" stroke={s('#78350f')} strokeWidth="7" />
          <circle cx="42" cy="64" r="20" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          <circle cx="54" cy="48" r="14" fill={f('#f59e0b')} stroke={s()} strokeWidth={sw} />
          {detail && <circle cx="44" cy="60" r="6" fill="#451a03" />}
        </g>
      );

    case 'drum':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="20" y="40" width="60" height="38" rx="6" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="50" cy="40" rx="30" ry="10" fill={f('#fef3c7')} stroke={s()} strokeWidth={sw} />
          <line x1="28" y1="20" x2="46" y2="38" stroke={s('#92400e')} strokeWidth="3.5" />
          <line x1="72" y1="20" x2="54" y2="38" stroke={s('#92400e')} strokeWidth="3.5" />
          {detail && <path d="M22 48 L36 76 L50 48 L64 76 L78 48" fill="none" stroke="#fde047" strokeWidth="2.5" />}
        </g>
      );

    case 'stethoscope':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M28 20 V44 A22 22 0 0 0 72 44 V20" fill="none" stroke={s('#0284c7')} strokeWidth="5" />
          <path d="M50 66 V76 A12 12 0 0 0 74 76 V64" fill="none" stroke={s('#0284c7')} strokeWidth="5" />
          <circle cx="74" cy="58" r="9" fill={f('#cbd5e1')} stroke={s('#334155')} strokeWidth={sw} />
        </g>
      );

    case 'glasses':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="30" cy="54" r="16" fill={f('#e0f2fe')} stroke={s('#1e293b')} strokeWidth="4" />
          <circle cx="70" cy="54" r="16" fill={f('#e0f2fe')} stroke={s('#1e293b')} strokeWidth="4" />
          <path d="M46 54 Q50 48 54 54" fill="none" stroke={s('#1e293b')} strokeWidth="4" />
        </g>
      );

    case 'eye':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M12 50 Q50 18 88 50 Q50 82 12 50 Z" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <circle cx="50" cy="50" r="15" fill={f('#2563eb')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="50" cy="50" r="7" fill="#0f172a" />
              <circle cx="55" cy="45" r="3" fill="#ffffff" />
            </>
          )}
        </g>
      );

    case 'ear':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M36 36 C36 16 70 16 70 42 C70 58 58 64 56 74 C54 84 38 84 36 74" fill={f('#fdba74')} stroke={s()} strokeWidth={sw} />
          {detail && <path d="M44 42 C44 30 60 30 60 44 C60 54 48 54 48 64" fill="none" stroke="#9a3412" strokeWidth="3" />}
        </g>
      );

    case 'hand':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M30 56 V32 A5 5 0 0 1 40 32 V48 V24 A5 5 0 0 1 50 24 V48 V26 A5 5 0 0 1 60 26 V48 V34 A5 5 0 0 1 70 34 V62 C70 76 60 84 48 84 C36 84 24 74 20 62 L18 54 A5 5 0 0 1 28 50 Z" fill={f('#fdba74')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'foot':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="48" cy="60" rx="18" ry="24" fill={f('#fdba74')} stroke={s()} strokeWidth={sw} />
          <circle cx="34" cy="28" r="6" fill={f('#fdba74')} stroke={s()} strokeWidth={1.8} />
          <circle cx="46" cy="24" r="5" fill={f('#fdba74')} stroke={s()} strokeWidth={1.8} />
          <circle cx="56" cy="26" r="4.5" fill={f('#fdba74')} stroke={s()} strokeWidth={1.8} />
          <circle cx="64" cy="31" r="4" fill={f('#fdba74')} stroke={s()} strokeWidth={1.8} />
          <circle cx="70" cy="38" r="3.5" fill={f('#fdba74')} stroke={s()} strokeWidth={1.8} />
        </g>
      );

    case 'candle_tall':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="34" y="34" width="32" height="50" rx="5" fill={f('#fef3c7')} stroke={s()} strokeWidth={sw} />
          <path d="M50 12 C57 20 56 30 50 32 C44 30 43 20 50 12 Z" fill={f('#f97316')} stroke={s('#c2410c')} strokeWidth={sw} />
          {detail && <path d="M34 44 Q42 52 50 44 Q58 52 66 44" fill="none" stroke="#fde68a" strokeWidth="3" />}
        </g>
      );

    case 'candle_short':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="50" cy="82" rx="30" ry="7" fill={f('#fde68a')} stroke={s()} strokeWidth={sw} />
          <rect x="34" y="60" width="32" height="22" rx="5" fill={f('#fef3c7')} stroke={s()} strokeWidth={sw} />
          <path d="M50 42 C55 48 55 56 50 58 C45 56 45 48 50 42 Z" fill={f('#f97316')} stroke={s('#c2410c')} strokeWidth={sw} />
        </g>
      );

    case 'balloon_flat':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M26 56 C24 44 36 42 50 48 C64 54 76 48 76 58 C76 68 62 72 48 68 C34 64 28 66 26 56 Z" fill={f('#f43f5e')} stroke={s()} strokeWidth={sw} />
          <polygon points="75,58 84,53 84,63" fill={f('#e11d48')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'balloon':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 66 Q44 76 52 86" fill="none" stroke={s('#64748b')} strokeWidth={sw + 0.5} />
          <ellipse cx="50" cy="40" rx="24" ry="28" fill={f('#f43f5e')} stroke={s()} strokeWidth={sw} />
          <polygon points="45,67 55,67 50,73" fill={f('#e11d48')} stroke={s()} strokeWidth={sw} />
          {detail && <path d="M36 28 Q34 38 38 46" fill="none" stroke="#fecdd3" strokeWidth="3.5" />}
        </g>
      );

    case 'banana_peeled':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M40 22 C44 16 56 16 60 22 L58 58 H42 Z" fill={f('#fef9c3')} stroke={s('#ca8a04')} strokeWidth={sw} />
          <path d="M42 52 C28 54 18 68 20 80 C30 78 38 70 46 62 Z" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          <path d="M58 52 C72 54 82 68 80 80 C70 78 62 70 54 62 Z" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          <path d="M44 58 L50 84 L56 58 Z" fill={f('#eab308')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'pencil_stub':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="34,76 42,58 58,42 70,54 54,70" fill={f('#facc15')} stroke={s()} strokeWidth={sw} />
          <polygon points="34,76 42,58 54,70" fill={f('#fde68a')} stroke={s()} strokeWidth={sw} />
          <polygon points="34,76 37,69 41,73" fill={f('#0f172a')} />
          <polygon points="58,42 65,35 77,47 70,54" fill={f('#f472b6')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'honey_jar':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="30" y="20" width="40" height="10" rx="4" fill={f('#92400e')} stroke={s()} strokeWidth={sw} />
          <rect x="24" y="30" width="52" height="52" rx="14" fill={f('#f59e0b')} stroke={s('#78350f')} strokeWidth={sw} />
          {!silhouette && (
            <>
              <path d="M26 42 Q38 50 50 42 Q62 50 74 42 V32 H26 Z" fill={f('#fde047')} />
              <rect x="34" y="54" width="32" height="18" rx="4" fill={f('#fef3c7')} stroke={s('#b45309')} strokeWidth={1.6} />
            </>
          )}
        </g>
      );

    case 'orange_juice':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <line x1="60" y1="32" x2="72" y2="12" stroke={s('#ef4444')} strokeWidth={wireframe ? 3 : 4.5} />
          <polygon points="28,28 72,28 64,84 36,84" fill={f('#fb923c')} stroke={s('#c2410c')} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="68" cy="30" r="10" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
              <line x1="34" y1="38" x2="66" y2="38" stroke="#fed7aa" strokeWidth="3" />
            </>
          )}
        </g>
      );

    case 'tadpole':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M46 52 C60 44 70 60 86 50" fill="none" stroke={s('#1e293b')} strokeWidth={wireframe ? 3.2 : 6} />
          <ellipse cx="34" cy="52" rx="18" ry="13" fill={f('#334155')} stroke={s()} strokeWidth={sw} />
          {detail && <circle cx="27" cy="48" r="2.8" fill="#ffffff" />}
        </g>
      );

    case 'frog':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="34" cy="30" r="10" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <circle cx="66" cy="30" r="10" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="50" cy="56" rx="28" ry="22" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="22" cy="74" rx="10" ry="6" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="78" cy="74" rx="10" ry="6" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="34" cy="29" r="4" fill="#ffffff" />
              <circle cx="66" cy="29" r="4" fill="#ffffff" />
              <circle cx="34" cy="29" r="2" fill="#0f172a" />
              <circle cx="66" cy="29" r="2" fill="#0f172a" />
              <path d="M36 58 Q50 68 64 58" fill="none" stroke="#14532d" strokeWidth="3" />
            </>
          )}
        </g>
      );

    case 'wood_log':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="16" y="34" width="60" height="34" rx="8" fill={f('#92400e')} stroke={s()} strokeWidth={sw} />
          <ellipse cx="74" cy="51" rx="10" ry="17" fill={f('#fde68a')} stroke={s('#78350f')} strokeWidth={sw} />
          {detail && (
            <>
              <ellipse cx="74" cy="51" rx="5" ry="9" fill="none" stroke="#b45309" strokeWidth="2" />
              <line x1="26" y1="44" x2="54" y2="44" stroke="#78350f" strokeWidth="2.5" />
              <line x1="30" y1="58" x2="58" y2="58" stroke="#78350f" strokeWidth="2.5" />
            </>
          )}
        </g>
      );

    case 'chair':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="28" y="18" width="44" height="32" rx="4" fill={f('#d97706')} stroke={s()} strokeWidth={sw} />
          <rect x="24" y="50" width="52" height="10" rx="3" fill={f('#b45309')} stroke={s()} strokeWidth={sw} />
          <rect x="28" y="60" width="8" height="26" rx="2" fill={f('#92400e')} stroke={s()} strokeWidth={sw} />
          <rect x="64" y="60" width="8" height="26" rx="2" fill={f('#92400e')} stroke={s()} strokeWidth={sw} />
        </g>
      );

    case 'brick':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="16,44 34,30 84,30 66,44" fill={f('#f87171')} stroke={s('#7f1d1d')} strokeWidth={sw} />
          <rect x="16" y="44" width="50" height="28" rx="2" fill={f('#dc2626')} stroke={s('#7f1d1d')} strokeWidth={sw} />
          <polygon points="66,44 84,30 84,58 66,72" fill={f('#b91c1c')} stroke={s('#7f1d1d')} strokeWidth={sw} />
        </g>
      );

    case 'wall':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="16" y="24" width="68" height="54" rx="4" fill={f('#dc2626')} stroke={s('#7f1d1d')} strokeWidth={sw} />
          {!silhouette && (
            <>
              <line x1="16" y1="42" x2="84" y2="42" stroke="#fef2f2" strokeWidth="3" />
              <line x1="16" y1="60" x2="84" y2="60" stroke="#fef2f2" strokeWidth="3" />
              <line x1="50" y1="24" x2="50" y2="42" stroke="#fef2f2" strokeWidth="3" />
              <line x1="34" y1="42" x2="34" y2="60" stroke="#fef2f2" strokeWidth="3" />
              <line x1="66" y1="42" x2="66" y2="60" stroke="#fef2f2" strokeWidth="3" />
              <line x1="50" y1="60" x2="50" y2="78" stroke="#fef2f2" strokeWidth="3" />
            </>
          )}
        </g>
      );

    case 'moon_full':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="50" cy="50" r="30" fill={f('#fef08a')} stroke={s('#ca8a04')} strokeWidth={sw} />
          {detail && (
            <>
              <circle cx="38" cy="40" r="6" fill="#fde047" />
              <circle cx="62" cy="56" r="8" fill="#fde047" />
              <circle cx="46" cy="64" r="4" fill="#fde047" />
            </>
          )}
        </g>
      );

    case 'rocket':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 12 C64 26 66 48 64 68 H36 C34 48 36 26 50 12 Z" fill={f('#f8fafc')} stroke={s()} strokeWidth={sw} />
          <polygon points="36,54 20,74 36,68" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <polygon points="64,54 80,74 64,68" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <polygon points="42,68 58,68 50,88" fill={f('#f97316')} stroke={s()} strokeWidth={sw} />
          {!silhouette && <circle cx="50" cy="40" r="8" fill={f('#38bdf8')} stroke={s()} strokeWidth={2} />}
        </g>
      );

    case 'train':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="20" y="34" width="60" height="36" rx="6" fill={f('#2563eb')} stroke={s()} strokeWidth={sw} />
          <rect x="52" y="20" width="24" height="16" rx="3" fill={f('#ef4444')} stroke={s()} strokeWidth={sw} />
          <rect x="26" y="22" width="10" height="14" rx="2" fill={f('#334155')} stroke={s()} strokeWidth={sw} />
          <circle cx="32" cy="74" r="8" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
          <circle cx="52" cy="74" r="8" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
          <circle cx="70" cy="74" r="8" fill={f('#1e293b')} stroke={s()} strokeWidth={sw} />
          {detail && <rect x="56" y="40" width="16" height="12" rx="2" fill="#bae6fd" />}
        </g>
      );

    case 'soap':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="18" y="36" width="64" height="36" rx="18" fill={f('#f472b6')} stroke={s('#be185d')} strokeWidth={sw} />
          {detail && (
            <>
              <rect x="28" y="46" width="44" height="16" rx="8" fill="none" stroke="#fbcfe8" strokeWidth="2.5" />
              <circle cx="74" cy="24" r="6" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" />
              <circle cx="84" cy="34" r="4" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.6" />
            </>
          )}
        </g>
      );

    case 'rainbow':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M14 70 A36 36 0 0 1 86 70" fill="none" stroke={s('#ef4444')} strokeWidth={wireframe ? 3 : 7} />
          <path d="M22 70 A28 28 0 0 1 78 70" fill="none" stroke={s('#facc15')} strokeWidth={wireframe ? 3 : 7} />
          <path d="M30 70 A20 20 0 0 1 70 70" fill="none" stroke={s('#22c55e')} strokeWidth={wireframe ? 3 : 7} />
          <path d="M38 70 A12 12 0 0 1 62 70" fill="none" stroke={s('#3b82f6')} strokeWidth={wireframe ? 3 : 6} />
        </g>
      );

    case 'watering_can':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M26 42 H60 V76 H26 Z" fill={f('#22c55e')} stroke={s()} strokeWidth={sw} />
          <path d="M60 54 L82 36 L86 42 L60 66" fill={f('#16a34a')} stroke={s()} strokeWidth={sw} />
          <path d="M26 46 C12 46 12 68 26 68" fill="none" stroke={s('#15803d')} strokeWidth={wireframe ? 3.2 : 5} />
          <path d="M34 42 C34 26 52 26 52 42" fill="none" stroke={s('#15803d')} strokeWidth={wireframe ? 3.2 : 4.5} />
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
      className="select-none max-w-full h-auto rounded-2xl bg-slate-50 border-2 border-slate-200 p-2"
    >
      {/* Hafif dikkat dağıtıcı arka ızgara çizgileri */}
      <line x1="10" y1="50" x2="90" y2="50" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="50" y1="10" x2="50" y2="90" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
      {layers.map(renderWireShape)}
    </svg>
  );
}
