import { useId } from 'react';

const SIZE_CLASSES = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24 sm:w-28 sm:h-28',
  xl: 'w-28 h-28 sm:w-32 sm:h-32',
};

function Eyes({
  lx = 44,
  rx = 76,
  y = 56,
  r = 6.2,
  color = '#1e293b',
  happy = false,
  mood = 'idle',
}) {
  if (happy || mood === 'celebrating') {
    return (
      <g stroke={color} strokeWidth="3.2" strokeLinecap="round" fill="none">
        <path d={`M ${lx - 6} ${y + 1.5} Q ${lx} ${y - 6.5} ${lx + 6} ${y + 1.5}`} />
        <path d={`M ${rx - 6} ${y + 1.5} Q ${rx} ${y - 6.5} ${rx + 6} ${y + 1.5}`} />
      </g>
    );
  }
  if (mood === 'thinking') {
    return (
      <g>
        <g className="avatar-eyes-blink" style={{ transformOrigin: `60px ${y}px` }}>
          <circle cx={lx + 1.4} cy={y - 1.2} r={r * 0.94} fill={color} />
          <circle cx={rx + 1.4} cy={y - 1.2} r={r * 0.94} fill={color} />
          <circle cx={lx + 1.4 - r * 0.25} cy={y - 1.2 - r * 0.34} r={r * 0.34} fill="#ffffff" />
          <circle cx={rx + 1.4 - r * 0.25} cy={y - 1.2 - r * 0.34} r={r * 0.34} fill="#ffffff" />
        </g>
        <path
          d={`M ${lx - 6.5} ${y - r - 4} Q ${lx} ${y - r - 7.5} ${lx + 5.5} ${y - r - 3.5}`}
          fill="none"
          stroke={color}
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d={`M ${rx - 5.5} ${y - r - 2.5} Q ${rx} ${y - r - 5} ${rx + 6.5} ${y - r - 6.5}`}
          fill="none"
          stroke={color}
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.72"
        />
      </g>
    );
  }
  if (mood === 'encouraging') {
    return (
      <g>
        <g className="avatar-eyes-blink" style={{ transformOrigin: `60px ${y}px` }}>
          <circle cx={lx} cy={y} r={r * 0.96} fill={color} />
          <circle cx={rx} cy={y} r={r * 0.96} fill={color} />
          <circle cx={lx - r * 0.3} cy={y - r * 0.34} r={r * 0.4} fill="#ffffff" />
          <circle cx={rx - r * 0.3} cy={y - r * 0.34} r={r * 0.4} fill="#ffffff" />
          <circle cx={lx + r * 0.28} cy={y + r * 0.28} r={r * 0.2} fill="#ffffff" opacity="0.85" />
          <circle cx={rx + r * 0.28} cy={y + r * 0.28} r={r * 0.2} fill="#ffffff" opacity="0.85" />
        </g>
        <path
          d={`M ${lx - 5.5} ${y - r - 3.2} Q ${lx} ${y - r - 6.2} ${lx + 5.5} ${y - r - 3.2}`}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d={`M ${rx - 5.5} ${y - r - 3.2} Q ${rx} ${y - r - 6.2} ${rx + 5.5} ${y - r - 3.2}`}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.5"
        />
      </g>
    );
  }
  return (
    <g className="avatar-eyes-blink" style={{ transformOrigin: `60px ${y}px` }}>
      <circle cx={lx} cy={y} r={r} fill={color} />
      <circle cx={rx} cy={y} r={r} fill={color} />
      <circle cx={lx - r * 0.34} cy={y - r * 0.34} r={r * 0.36} fill="#ffffff" />
      <circle cx={rx - r * 0.34} cy={y - r * 0.34} r={r * 0.36} fill="#ffffff" />
      <circle cx={lx + r * 0.3} cy={y + r * 0.32} r={r * 0.16} fill="#ffffff" opacity="0.7" />
      <circle cx={rx + r * 0.3} cy={y + r * 0.32} r={r * 0.16} fill="#ffffff" opacity="0.7" />
    </g>
  );
}

function Cheeks({ lx = 33, rx = 87, y = 66, color = '#fb7185', opacity = 0.42 }) {
  return (
    <g fill={color} opacity={opacity}>
      <ellipse cx={lx} cy={y} rx="6.5" ry="4" />
      <ellipse cx={rx} cy={y} rx="6.5" ry="4" />
    </g>
  );
}

function Mouth({ cx = 60, y = 72, speaking = false, stroke = '#7c2d12', w = 11, mood = 'idle' }) {
  if (speaking) {
    return (
      <g className="avatar-mouth-talk" style={{ transformOrigin: `${cx}px ${y}px` }}>
        <ellipse cx={cx} cy={y + 1.5} rx={w * 0.62} ry="5.5" fill="#991b1b" />
        <ellipse cx={cx} cy={y + 4.5} rx={w * 0.38} ry="2.4" fill="#fb7185" />
        <path
          d={`M ${cx - w * 0.65} ${y - 1} Q ${cx} ${y + 2} ${cx + w * 0.65} ${y - 1}`}
          fill="none"
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (mood === 'thinking') {
    return (
      <path
        d={`M ${cx - w * 0.48} ${y + 1.2} Q ${cx} ${y - 0.8} ${cx + w * 0.55} ${y + 0.5}`}
        fill="none"
        stroke={stroke}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    );
  }
  if (mood === 'celebrating') {
    return (
      <g>
        <path
          d={`M ${cx - w * 0.78} ${y - 1.5} Q ${cx} ${y + 9} ${cx + w * 0.78} ${y - 1.5} Z`}
          fill="#991b1b"
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx={cx} cy={y + 4} rx={w * 0.36} ry="2.2" fill="#fb7185" />
      </g>
    );
  }
  if (mood === 'encouraging') {
    return (
      <path
        d={`M ${cx - w * 0.76} ${y - 0.6} Q ${cx} ${y + 7.5} ${cx + w * 0.76} ${y - 0.6}`}
        fill="none"
        stroke={stroke}
        strokeWidth="2.9"
        strokeLinecap="round"
      />
    );
  }
  return (
    <path
      d={`M ${cx - w * 0.7} ${y - 1} Q ${cx} ${y + 6.5} ${cx + w * 0.7} ${y - 1}`}
      fill="none"
      stroke={stroke}
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  );
}

function MoodOverlay({ mood }) {
  if (mood === 'thinking') {
    return (
      <g aria-hidden="true">
        <circle
          cx="96"
          cy="28"
          r="3.2"
          fill="#ffffff"
          stroke="#6366f1"
          strokeWidth="1.8"
          className="helper-thought-dot"
        />
        <circle
          cx="104"
          cy="19"
          r="4.6"
          fill="#ffffff"
          stroke="#6366f1"
          strokeWidth="1.8"
          className="helper-thought-dot"
          style={{ animationDelay: '0.25s' }}
        />
        <circle
          cx="113"
          cy="10"
          r="6.2"
          fill="#eef2ff"
          stroke="#4f46e5"
          strokeWidth="1.8"
          className="helper-thought-dot"
          style={{ animationDelay: '0.5s' }}
        />
      </g>
    );
  }
  if (mood === 'celebrating') {
    return (
      <g aria-hidden="true">
        <path
          d="M16 20 L18.5 25 L24 27 L18.5 29 L16 34 L13.5 29 L8 27 L13.5 25 Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="1"
        />
        <path
          d="M104 16 L106 20.5 L110.5 22.5 L106 24.5 L104 29 L102 24.5 L97.5 22.5 L102 20.5 Z"
          fill="#34d399"
          stroke="#059669"
          strokeWidth="1"
        />
        <circle cx="96" cy="96" r="3.4" fill="#fbbf24" />
        <circle cx="20" cy="92" r="2.8" fill="#f472b6" />
      </g>
    );
  }
  if (mood === 'encouraging') {
    return (
      <g aria-hidden="true">
        <path
          d="M101 25 C101 21.5 96 20.5 95 24 C94 20.5 89 21.5 89 25 C89 29 95 33 95 33 C95 33 101 29 101 25 Z"
          fill="#fb7185"
          stroke="#e11d48"
          strokeWidth="1.2"
        />
        <circle cx="106" cy="18" r="2.4" fill="#fbbf24" />
      </g>
    );
  }
  return null;
}

function MascotIllustration({ emoji, uid, speaking, happy, mood = 'idle' }) {
  const g = (name) => `${uid}_${name}`;

  switch (emoji) {
    // 1. BİLSEM KEDİSİ — Gözlüklü, kırmızı fularlı neşeli tekir kedi
    case '🐱':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fed7aa" />
            </radialGradient>
            <linearGradient id={g('fur')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fdba74" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Parıltı yıldızları */}
          <path d="M22 28 L24 32 L28 34 L24 36 L22 40 L20 36 L16 34 L20 32 Z" fill="#f59e0b" opacity="0.65" />
          <circle cx="98" cy="30" r="3" fill="#6366f1" opacity="0.5" />
          {/* Kulaklar */}
          <path d="M26 52 L22 18 L52 34 Z" fill={`url(#${g('fur')})`} stroke="#ea580c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M94 52 L98 18 L68 34 Z" fill={`url(#${g('fur')})`} stroke="#ea580c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M30 45 L28 26 L45 36 Z" fill="#fda4af" />
          <path d="M90 45 L92 26 L75 36 Z" fill="#fda4af" />
          {/* Baş */}
          <ellipse cx="60" cy="63" rx="38" ry="33" fill={`url(#${g('fur')})`} stroke="#ea580c" strokeWidth="2.5" />
          {/* Alın çizgileri */}
          <path d="M60 31 V41 M51 33 L54 41 M69 33 L66 41" stroke="#c2410c" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
          {/* Açık krem ağızlık */}
          <ellipse cx="60" cy="73" rx="22" ry="15" fill="#fffbeb" />
          {/* Kırmızı fular */}
          <path d="M35 88 Q60 99 85 88 L81 102 Q60 109 39 102 Z" fill="#e11d48" />
          <path d="M52 94 L68 94 L64 109 L56 109 Z" fill="#be123c" />
          <circle cx="60" cy="96" r="4" fill="#fbbf24" />
          {/* Gözler & Keşif Gözlüğü */}
          <Eyes lx={44} rx={76} y={56} r={5.6} happy={happy} mood={mood} />
          <g fill="none" stroke="#312e81" strokeWidth="2.8">
            <circle cx="44" cy="56" r="11.5" fill="#ffffff" fillOpacity="0.18" />
            <circle cx="76" cy="56" r="11.5" fill="#ffffff" fillOpacity="0.18" />
            <path d="M55.5 56 Q60 53 64.5 56" />
          </g>
          <Cheeks lx={31} rx={89} y={67} />
          {/* Burun ve Bıyıklar */}
          <path d="M55 66 Q60 63 65 66 L60 71 Z" fill="#e11d48" />
          <Mouth cx={60} y={76} speaking={speaking} mood={mood} stroke="#9a3412" w={10} />
          <g stroke="#9a3412" strokeWidth="2" strokeLinecap="round" opacity="0.65">
            <path d="M18 65 L32 67 M17 72 L32 72 M102 65 L88 67 M103 72 L88 72" />
          </g>
        </g>
      );

    // 2. BİLGE TİLKİ — Zümrüt bereli, kurnaz gülümsemeli akıllı tilki
    case '🦊':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#ffedd5" />
              <stop offset="100%" stopColor="#fecaca" />
            </radialGradient>
            <linearGradient id={g('fur')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Uzun sivri tilki kulakları */}
          <path d="M25 56 L17 15 L52 35 Z" fill={`url(#${g('fur')})`} stroke="#c2410c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M95 56 L103 15 L68 35 Z" fill={`url(#${g('fur')})`} stroke="#c2410c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M27 48 L22 23 L44 37 Z" fill="#fff7ed" />
          <path d="M93 48 L98 23 L76 37 Z" fill="#fff7ed" />
          {/* Kulak uçları koyu */}
          <path d="M17 15 L29 22 L21 30 Z" fill="#431407" />
          <path d="M103 15 L91 22 L99 30 Z" fill="#431407" />
          {/* Yüz */}
          <path
            d="M21 62 C21 38 40 31 60 31 C80 31 99 38 99 62 C99 82 78 96 60 98 C42 96 21 82 21 62 Z"
            fill={`url(#${g('fur')})`}
            stroke="#c2410c"
            strokeWidth="2.5"
          />
          {/* Beyaz tilki yanak maskesi */}
          <path
            d="M22 65 Q36 58 49 72 Q60 80 71 72 Q84 58 98 65 C94 84 76 96 60 98 C44 96 26 84 22 65 Z"
            fill="#fffbeb"
          />
          {/* Zümrüt keşif beresi */}
          <path d="M36 35 Q60 15 84 35 Q60 40 36 35 Z" fill="#059669" stroke="#065f46" strokeWidth="2" />
          <circle cx="60" cy="24" r="4" fill="#fbbf24" />
          <Eyes lx={44} rx={76} y={56} r={5.6} happy={happy} mood={mood} />
          <Cheeks lx={32} rx={88} y={69} color="#fb7185" opacity={0.35} />
          {/* Siyah sivri burun */}
          <ellipse cx="60" cy="70" rx="6.5" ry="4.5" fill="#1e293b" />
          <ellipse cx="58" cy="68.5" rx="2" ry="1.2" fill="#ffffff" opacity="0.65" />
          <Mouth cx={60} y={80} speaking={speaking} mood={mood} stroke="#7c2d12" w={10} />
        </g>
      );

    // 3. KÂŞİF BAYKUŞ — Akademik kep ve altın gözlüklü bilge baykuş
    case '🦉':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#e0e7ff" />
              <stop offset="100%" stopColor="#c7d2fe" />
            </radialGradient>
            <linearGradient id={g('body')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#3730a3" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Küçük yıldızlar */}
          <circle cx="22" cy="36" r="2.5" fill="#f59e0b" />
          <circle cx="99" cy="40" r="2.5" fill="#f59e0b" />
          {/* Gövde ve kulak tüyleri */}
          <path d="M28 40 L22 22 L44 33 Z" fill="#4338ca" />
          <path d="M92 40 L98 22 L76 33 Z" fill="#4338ca" />
          <ellipse cx="60" cy="67" rx="38" ry="37" fill={`url(#${g('body')})`} stroke="#312e81" strokeWidth="2.5" />
          {/* Göğüs tüy deseni */}
          <ellipse cx="60" cy="87" rx="24" ry="16" fill="#e0e7ff" />
          <path d="M46 84 Q51 89 56 84 M64 84 Q69 89 74 84 M55 92 Q60 97 65 92" stroke="#6366f1" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* Baykuş yüz halkaları */}
          <circle cx="44" cy="56" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
          <circle cx="76" cy="56" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
          {/* Altın bilgin gözlüğü */}
          <circle cx="44" cy="56" r="13" fill="none" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="76" cy="56" r="13" fill="none" stroke="#f59e0b" strokeWidth="3" />
          <line x1="57" y1="56" x2="63" y2="56" stroke="#f59e0b" strokeWidth="3" />
          <Eyes lx={44} rx={76} y={56} r={5.8} color="#1e1b4b" happy={happy} mood={mood} />
          {/* Akademik kep */}
          <polygon points="60,12 90,24 60,34 30,24" fill="#1e1b4b" stroke="#0f172a" strokeWidth="2" />
          <path d="M42 29 V36 Q60 41 78 36 V29" fill="#312e81" />
          <path d="M84 25 V40" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="84" cy="41" r="3" fill="#fbbf24" />
          {/* Gaga (konuşurken açılır) */}
          {speaking ? (
            <g className="avatar-mouth-talk" style={{ transformOrigin: '60px 69px' }}>
              <polygon points="53,66 67,66 60,75" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
              <ellipse cx="60" cy="72" rx="4.5" ry="3.2" fill="#991b1b" />
            </g>
          ) : (
            <polygon points="53,65 67,65 60,76" fill="#fbbf24" stroke="#d97706" strokeWidth="1.8" strokeLinejoin="round" />
          )}
        </g>
      );

    // 4. CESUR ASLAN — Altın yıldız rozetli, güneş yeleli sevimli aslan
    case '🦁':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="100%" stopColor="#fde68a" />
            </radialGradient>
            <linearGradient id={g('mane')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Dalgalı güneş yelesi */}
          <g fill={`url(#${g('mane')})`} stroke="#92400e" strokeWidth="2">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const cx = 60 + Math.cos(rad) * 34;
              const cy = 62 + Math.sin(rad) * 34;
              return <circle key={deg} cx={cx} cy={cy} r="13.5" />;
            })}
          </g>
          {/* Kulaklar */}
          <circle cx="33" cy="36" r="10" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
          <circle cx="87" cy="36" r="10" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
          <circle cx="33" cy="36" r="5.5" fill="#fde68a" />
          <circle cx="87" cy="36" r="5.5" fill="#fde68a" />
          {/* Yüz */}
          <circle cx="60" cy="62" r="31" fill="#fcd34d" stroke="#d97706" strokeWidth="2.2" />
          {/* Küçük altın taç */}
          <path d="M47 31 L50 20 L56 26 L60 18 L64 26 L70 20 L73 31 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Krem ağızlık */}
          <ellipse cx="60" cy="72" rx="18" ry="13" fill="#fffbeb" />
          <Eyes lx={47} rx={73} y={56} r={5.4} happy={happy} mood={mood} />
          <Cheeks lx={36} rx={84} y={66} color="#f97316" opacity={0.35} />
          <path d="M54 66 Q60 63 66 66 L60 72 Z" fill="#92400e" />
          <Mouth cx={60} y={77} speaking={speaking} mood={mood} stroke="#78350f" w={10} />
        </g>
      );

    // 5. MERAKLI PANDA — Nane yeşili kulaklıklı ve bambu yapraklı sevimli panda
    case '🐼':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#d1fae5" />
              <stop offset="100%" stopColor="#a7f3d0" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Kulaklık bandı */}
          <path d="M21 62 A39 39 0 0 1 99 62" fill="none" stroke="#10b981" strokeWidth="6" strokeLinecap="round" />
          {/* Siyah kulaklar */}
          <circle cx="31" cy="34" r="13" fill="#1e293b" />
          <circle cx="89" cy="34" r="13" fill="#1e293b" />
          {/* Baş */}
          <ellipse cx="60" cy="64" rx="37" ry="33" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.5" />
          {/* Kulaklık pedleri */}
          <rect x="16" y="52" width="11" height="22" rx="5.5" fill="#059669" stroke="#065f46" strokeWidth="1.8" />
          <rect x="93" y="52" width="11" height="22" rx="5.5" fill="#059669" stroke="#065f46" strokeWidth="1.8" />
          {/* Panda göz lekeleri */}
          <ellipse cx="44" cy="58" rx="12" ry="10" transform="rotate(-16 44 58)" fill="#1e293b" />
          <ellipse cx="76" cy="58" rx="12" ry="10" transform="rotate(16 76 58)" fill="#1e293b" />
          {/* Parlak gözler */}
          {happy ? (
            <Eyes lx={44} rx={76} y={58} color="#ffffff" happy />
          ) : (
            <g className="avatar-eyes-blink" style={{ transformOrigin: '60px 58px' }}>
              <circle cx="44" cy="57" r="4.8" fill="#ffffff" />
              <circle cx="76" cy="57" r="4.8" fill="#ffffff" />
              <circle cx="44.8" cy="57.5" r="2.8" fill="#0f172a" />
              <circle cx="75.2" cy="57.5" r="2.8" fill="#0f172a" />
              <circle cx="43.2" cy="55.8" r="1.4" fill="#ffffff" />
              <circle cx="73.8" cy="55.8" r="1.4" fill="#ffffff" />
            </g>
          )}
          <Cheeks lx={32} rx={88} y={69} />
          {/* Minik bambu yaprağı saç tokası */}
          <path d="M58 31 Q67 21 75 26 Q68 35 58 31 Z" fill="#10b981" stroke="#047857" strokeWidth="1.5" />
          {/* Burun & Ağız */}
          <ellipse cx="60" cy="68" rx="6" ry="4" fill="#1e293b" />
          <Mouth cx={60} y={78} speaking={speaking} mood={mood} stroke="#334155" w={10} />
        </g>
      );

    // 6. SADIK KÖPEK — Sarkık kulaklı, göz lekeli ve turkuaz papyonlu sevimli köpek
    case '🐶':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#bae6fd" />
            </radialGradient>
            <linearGradient id={g('fur')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Sarkık kahverengi kulaklar */}
          <ellipse cx="24" cy="62" rx="12" ry="24" transform="rotate(14 24 62)" fill="#92400e" stroke="#78350f" strokeWidth="2.2" />
          <ellipse cx="96" cy="62" rx="12" ry="24" transform="rotate(-14 96 62)" fill="#92400e" stroke="#78350f" strokeWidth="2.2" />
          {/* Baş */}
          <ellipse cx="60" cy="61" rx="35" ry="33" fill={`url(#${g('fur')})`} stroke="#d97706" strokeWidth="2.4" />
          {/* Sevimli göz çevresi benek */}
          <ellipse cx="44" cy="54" rx="13" ry="12" fill="#b45309" opacity="0.72" />
          {/* Krem ağız bölgesi */}
          <ellipse cx="60" cy="72" rx="20" ry="15" fill="#fffbeb" />
          {/* Turkuaz papyon */}
          <polygon points="60,96 44,89 44,104" fill="#0d9488" stroke="#115e59" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="60,96 76,89 76,104" fill="#0d9488" stroke="#115e59" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="60" cy="96" r="4.5" fill="#2dd4bf" stroke="#115e59" strokeWidth="1.5" />
          <Eyes lx={45} rx={75} y={54} r={5.6} happy={happy} mood={mood} />
          <Cheeks lx={32} rx={88} y={66} />
          {/* Parlak burun */}
          <ellipse cx="60" cy="66" rx="7.5" ry="5.5" fill="#1e293b" />
          <ellipse cx="58" cy="64.5" rx="2.4" ry="1.4" fill="#ffffff" opacity="0.65" />
          {/* Neşeli dil veya konuşma */}
          {speaking ? (
            <Mouth cx={60} y={77} speaking stroke="#78350f" w={11} />
          ) : (
            <g>
              <path d="M52 74 Q60 81 68 74" fill="none" stroke="#78350f" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M56 77 Q60 86 64 77 Z" fill="#fb7185" />
            </g>
          )}
        </g>
      );

    // 7. HIZLI TAVŞAN — Uzun pembe kulaklı, yıldız bandanalı sevimli tavşan
    case '🐰':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#fce7f3" />
              <stop offset="100%" stopColor="#fde68a" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Uzun tavşan kulakları */}
          <ellipse cx="43" cy="27" rx="10" ry="23" transform="rotate(-10 43 27)" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2.4" />
          <ellipse cx="77" cy="27" rx="10" ry="23" transform="rotate(10 77 27)" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2.4" />
          <ellipse cx="43" cy="29" rx="5.5" ry="15" transform="rotate(-10 43 29)" fill="#fbcfe8" />
          <ellipse cx="77" cy="29" rx="5.5" ry="15" transform="rotate(10 77 29)" fill="#fbcfe8" />
          {/* Baş */}
          <ellipse cx="60" cy="68" rx="35" ry="30" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2.5" />
          {/* Yıldızlı hız bandı */}
          <path d="M30 52 Q60 44 90 52 L88 58 Q60 51 32 58 Z" fill="#ec4899" />
          <path d="M60 45 L62 49 L66 50 L63 53 L64 57 L60 55 L56 57 L57 53 L54 50 L58 49 Z" fill="#fde047" />
          <Eyes lx={45} rx={75} y={64} r={5.4} happy={happy} mood={mood} />
          <Cheeks lx={32} rx={88} y={74} color="#f472b6" opacity={0.48} />
          {/* Pembe burun */}
          <ellipse cx="60" cy="72" rx="4.8" ry="3.4" fill="#f472b6" />
          <Mouth cx={60} y={81} speaking={speaking} mood={mood} stroke="#831843" w={9} />
        </g>
      );

    // 8. SAKİN KOALA — Pofuduk kulaklı, okaliptüs yapraklı gümüşi koala
    case '🐨':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </radialGradient>
            <linearGradient id={g('fur')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Büyük pofuduk kulaklar */}
          <circle cx="24" cy="52" r="18" fill={`url(#${g('fur')})`} stroke="#64748b" strokeWidth="2.2" />
          <circle cx="96" cy="52" r="18" fill={`url(#${g('fur')})`} stroke="#64748b" strokeWidth="2.2" />
          <circle cx="25" cy="53" r="10.5" fill="#f1f5f9" />
          <circle cx="95" cy="53" r="10.5" fill="#f1f5f9" />
          {/* Baş */}
          <ellipse cx="60" cy="64" rx="35" ry="32" fill={`url(#${g('fur')})`} stroke="#64748b" strokeWidth="2.4" />
          <ellipse cx="60" cy="76" rx="22" ry="15" fill="#f8fafc" opacity="0.7" />
          {/* Okaliptüs yaprağı aksesuar */}
          <path d="M74 33 Q88 22 93 33 Q84 42 74 33 Z" fill="#10b981" stroke="#047857" strokeWidth="1.6" />
          <Eyes lx={44} rx={76} y={59} r={5.3} happy={happy} mood={mood} />
          <Cheeks lx={32} rx={88} y={69} />
          {/* Büyük karakteristik koala burnu */}
          <ellipse cx="60" cy="66" rx="8.5" ry="11" fill="#334155" />
          <ellipse cx="57.5" cy="62" rx="2.3" ry="3.5" fill="#ffffff" opacity="0.45" />
          <Mouth cx={60} y={82} speaking={speaking} mood={mood} stroke="#334155" w={9} />
        </g>
      );

    // 9. ZEKİ PENGUEN — Kırmızı-sarı atkılı neşeli penguen
    case '🐧':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#93c5fd" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Kar tanesi parıltısı */}
          <circle cx="23" cy="30" r="3" fill="#ffffff" opacity="0.85" />
          <circle cx="97" cy="28" r="2.5" fill="#ffffff" opacity="0.85" />
          {/* Kafa/Gövde */}
          <ellipse cx="60" cy="65" rx="36" ry="38" fill="#1e293b" stroke="#0f172a" strokeWidth="2.4" />
          {/* Beyaz kalp biçimli yüz maskesi */}
          <path
            d="M32 62 C32 45 45 42 54 49 L60 54 L66 49 C75 42 88 45 88 62 C88 83 75 95 60 96 C45 95 32 83 32 62 Z"
            fill="#ffffff"
          />
          {/* Sıcak atkı */}
          <path d="M31 86 Q60 97 89 86 L86 98 Q60 107 34 98 Z" fill="#ef4444" />
          <path d="M45 91 V100 M60 93 V102 M75 91 V100" stroke="#fbbf24" strokeWidth="3.2" />
          <rect x="68" y="92" width="10" height="17" rx="4" fill="#dc2626" />
          <Eyes lx={45} rx={75} y={60} r={5.4} happy={happy} mood={mood} />
          <Cheeks lx={35} rx={85} y={69} color="#fb7185" opacity={0.42} />
          {/* Turuncu gaga */}
          {speaking ? (
            <g className="avatar-mouth-talk" style={{ transformOrigin: '60px 71px' }}>
              <ellipse cx="60" cy="70" rx="8.5" ry="5" fill="#f97316" />
              <ellipse cx="60" cy="72.5" rx="5.5" ry="3.5" fill="#991b1b" />
            </g>
          ) : (
            <path d="M51 69 Q60 64 69 69 Q60 79 51 69 Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.5" />
          )}
        </g>
      );

    // 10. BİLGE DİNOZOR — Nane-zümrüt renkli, sarı sırt pullu dost dinozor
    case '🦕':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#ecfccb" />
              <stop offset="100%" stopColor="#a7f3d0" />
            </radialGradient>
            <linearGradient id={g('skin')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Yumuşak sarı sırt/baş dikenleri */}
          <path d="M44 33 L49 18 L57 30 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M57 30 L64 16 L71 31 Z" fill="#fb923c" stroke="#ea580c" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M70 33 L80 22 L82 37 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Baş ve boyun */}
          <path d="M44 84 V105 H76 V84 Z" fill="#10b981" />
          <ellipse cx="60" cy="63" rx="36" ry="31" fill={`url(#${g('skin')})`} stroke="#047857" strokeWidth="2.4" />
          {/* Açık sarı çene altı */}
          <ellipse cx="60" cy="77" rx="24" ry="14" fill="#d1fae5" />
          {/* Sevimli benekler */}
          <circle cx="34" cy="48" r="4" fill="#047857" opacity="0.35" />
          <circle cx="86" cy="49" r="3.5" fill="#047857" opacity="0.35" />
          <Eyes lx={44} rx={76} y={56} r={5.6} happy={happy} mood={mood} />
          <Cheeks lx={31} rx={89} y={67} color="#fb7185" opacity={0.4} />
          {/* Küçük burun delikleri */}
          <circle cx="55" cy="66" r="1.8" fill="#065f46" />
          <circle cx="65" cy="66" r="1.8" fill="#065f46" />
          <Mouth cx={60} y={76} speaking={speaking} mood={mood} stroke="#065f46" w={12} />
        </g>
      );

    // 11. GÖKKUŞAĞI — Altın boynuzlu, pastel gökkuşağı yeleli tek boynuz
    case '🦄':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#fdf4ff" />
              <stop offset="100%" stopColor="#e9d5ff" />
            </radialGradient>
            <linearGradient id={g('horn')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Kulaklar */}
          <path d="M32 48 L25 22 L48 36 Z" fill="#ffffff" stroke="#d8b4fe" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M88 48 L95 22 L72 36 Z" fill="#ffffff" stroke="#d8b4fe" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M33 43 L30 29 L44 37 Z" fill="#f9a8d4" />
          <path d="M87 43 L90 29 L76 37 Z" fill="#f9a8d4" />
          {/* Altın burgu boynuz */}
          <polygon points="60,10 68,38 52,38" fill={`url(#${g('horn')})`} stroke="#d97706" strokeWidth="2" strokeLinejoin="round" />
          <path d="M55 28 L65 24 M54 34 L66 30" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
          {/* Baş */}
          <ellipse cx="60" cy="66" rx="34" ry="31" fill="#ffffff" stroke="#d8b4fe" strokeWidth="2.4" />
          {/* Gökkuşağı kahkül */}
          <path d="M38 42 Q50 28 60 40 Q52 49 38 42 Z" fill="#f472b6" />
          <path d="M52 38 Q65 26 76 41 Q65 49 52 38 Z" fill="#60a5fa" />
          <path d="M66 42 Q78 32 86 46 Q74 52 66 42 Z" fill="#a78bfa" />
          {/* Pembe burun bölgesi */}
          <ellipse cx="60" cy="78" rx="20" ry="13" fill="#fce7f3" />
          <Eyes lx={45} rx={75} y={60} r={5.4} color="#4c1d95" happy={happy} mood={mood} />
          <Cheeks lx={32} rx={88} y={70} color="#f472b6" opacity={0.45} />
          <circle cx="53" cy="74" r="2" fill="#db2777" />
          <circle cx="67" cy="74" r="2" fill="#db2777" />
          <Mouth cx={60} y={83} speaking={speaking} mood={mood} stroke="#831843" w={9} />
        </g>
      );

    // 12. YILDIZ ROKETİ — Sevimli yüzlü uzay roketi
    case '🚀':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#312e81" />
            </radialGradient>
            <linearGradient id={g('hull')} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Uzay yıldızları */}
          <circle cx="24" cy="30" r="2.2" fill="#fde047" />
          <circle cx="96" cy="34" r="2.6" fill="#38bdf8" />
          <circle cx="28" cy="84" r="1.8" fill="#ffffff" />
          <circle cx="94" cy="78" r="2" fill="#fde047" />
          {/* Kanatçıklar */}
          <path d="M36 68 L22 90 L38 86 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" strokeLinejoin="round" />
          <path d="M84 68 L98 90 L82 86 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" strokeLinejoin="round" />
          {/* Alev */}
          <path d="M48 90 Q60 114 72 90 Z" fill="#f97316" />
          <path d="M53 90 Q60 105 67 90 Z" fill="#fde047" />
          {/* Gövde */}
          <path
            d="M60 14 C78 28 84 52 82 88 H38 C36 52 42 28 60 14 Z"
            fill={`url(#${g('hull')})`}
            stroke="#94a3b8"
            strokeWidth="2.2"
          />
          {/* Kırmızı burun konisi */}
          <path d="M60 14 C70 22 75 30 77 36 H43 C45 30 50 22 60 14 Z" fill="#ef4444" />
          {/* Parlak cam lomboz (yüz) */}
          <circle cx="60" cy="59" r="18" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="3.5" />
          <Eyes lx={53} rx={67} y={56} r={3.6} color="#0f172a" happy={happy} mood={mood} />
          <Mouth cx={60} y={66} speaking={speaking} mood={mood} stroke="#0369a1" w={7.5} />
        </g>
      );

    // 13. GİZLİ AVATAR: ZEKA EJDERHASI
    case '🐉':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#d1fae5" />
              <stop offset="100%" stopColor="#fde68a" />
            </radialGradient>
            <linearGradient id={g('scale')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Altın boynuzlar */}
          <path d="M36 38 Q26 20 34 15 Q42 22 44 36 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
          <path d="M84 38 Q94 20 86 15 Q78 22 76 36 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
          {/* Küçük kanatçıklar */}
          <path d="M26 66 L12 52 L22 78 Z" fill="#f59e0b" />
          <path d="M94 66 L108 52 L98 78 Z" fill="#f59e0b" />
          {/* Baş */}
          <ellipse cx="60" cy="64" rx="35" ry="31" fill={`url(#${g('scale')})`} stroke="#065f46" strokeWidth="2.4" />
          <ellipse cx="60" cy="77" rx="22" ry="14" fill="#fef3c7" />
          <Eyes lx={44} rx={76} y={56} r={5.6} color="#1e293b" happy={happy} mood={mood} />
          <Cheeks lx={32} rx={88} y={67} color="#fb923c" opacity={0.45} />
          <circle cx="53" cy="68" r="2.2" fill="#065f46" />
          <circle cx="67" cy="68" r="2.2" fill="#065f46" />
          <Mouth cx={60} y={78} speaking={speaking} mood={mood} stroke="#065f46" w={11} />
        </g>
      );

    // 14. GİZLİ AVATAR: MANTIK ROBOTU
    case '🤖':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#cffafe" />
              <stop offset="100%" stopColor="#c7d2fe" />
            </radialGradient>
            <linearGradient id={g('metal')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Anten */}
          <line x1="60" y1="30" x2="60" y2="16" stroke="#4f46e5" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="14" r="6" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
          {/* Kulak düğmeleri */}
          <rect x="16" y="54" width="10" height="20" rx="4" fill="#4f46e5" />
          <rect x="94" y="54" width="10" height="20" rx="4" fill="#4f46e5" />
          {/* Robot başı */}
          <rect x="24" y="32" width="72" height="62" rx="22" fill={`url(#${g('metal')})`} stroke="#64748b" strokeWidth="2.5" />
          {/* Parlayan vizör ekran */}
          <rect x="33" y="44" width="54" height="28" rx="12" fill="#0f172a" />
          <circle cx="47" cy="58" r="5.5" fill="#38bdf8" />
          <circle cx="73" cy="58" r="5.5" fill="#38bdf8" />
          <circle cx="45.5" cy="56.5" r="2" fill="#ffffff" />
          <circle cx="71.5" cy="56.5" r="2" fill="#ffffff" />
          {/* Ağız ızgarası / konuşma dalgası */}
          {speaking ? (
            <g className="avatar-mouth-talk" style={{ transformOrigin: '60px 82px' }}>
              <rect x="44" y="77" width="32" height="10" rx="5" fill="#4f46e5" />
              <line x1="52" y1="79" x2="52" y2="85" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="60" y1="78" x2="60" y2="86" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="68" y1="79" x2="68" y2="85" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ) : (
            <path d="M46 81 Q60 88 74 81" fill="none" stroke="#4f46e5" strokeWidth="3.2" strokeLinecap="round" />
          )}
        </g>
      );

    // 15. GİZLİ AVATAR: KEŞİF DİNOZORU
    case '🦖':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#ffedd5" />
              <stop offset="100%" stopColor="#bef264" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Baş */}
          <ellipse cx="60" cy="65" rx="35" ry="30" fill="#fb923c" stroke="#c2410c" strokeWidth="2.4" />
          <ellipse cx="60" cy="77" rx="23" ry="13" fill="#ffedd5" />
          {/* Safari kâşif şapkası */}
          <ellipse cx="60" cy="36" rx="38" ry="8" fill="#a16207" stroke="#713f12" strokeWidth="2" />
          <path d="M36 36 C38 18 82 18 84 36 Z" fill="#ca8a04" stroke="#713f12" strokeWidth="2" />
          <rect x="37" y="31" width="46" height="5" rx="2" fill="#15803d" />
          <Eyes lx={45} rx={75} y={58} r={5.4} happy={happy} mood={mood} />
          <Cheeks lx={32} rx={88} y={68} />
          <Mouth cx={60} y={78} speaking={speaking} mood={mood} stroke="#7c2d12" w={12} />
        </g>
      );

    // 16. GİZLİ AVATAR: YILDIZ KAPTANI
    case '🧑‍🚀':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#4338ca" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          <circle cx="24" cy="28" r="2.2" fill="#fde047" />
          <circle cx="96" cy="32" r="2.2" fill="#38bdf8" />
          {/* Astronot kaskı */}
          <circle cx="60" cy="62" r="37" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
          <rect x="20" y="54" width="8" height="18" rx="4" fill="#6366f1" />
          <rect x="92" y="54" width="8" height="18" rx="4" fill="#6366f1" />
          {/* Cam vizör */}
          <ellipse cx="60" cy="62" rx="27" ry="24" fill="#fef3c7" stroke="#4f46e5" strokeWidth="3" />
          {/* Vizör cam parıltısı */}
          <path d="M40 46 Q48 41 56 43" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <Eyes lx={49} rx={71} y={60} r={4.5} happy={happy} mood={mood} />
          <Cheeks lx={39} rx={81} y={68} />
          <Mouth cx={60} y={73} speaking={speaking} mood={mood} stroke="#9a3412" w={8} />
        </g>
      );

    // 17. GİZLİ AVATAR: ŞAMPİYON KAPLAN
    case '🐯':
      return (
        <g>
          <defs>
            <radialGradient id={g('bg')} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fdba74" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill={`url(#${g('bg')})`} />
          {/* Kulaklar */}
          <circle cx="31" cy="36" r="12" fill="#f97316" stroke="#c2410c" strokeWidth="2.2" />
          <circle cx="89" cy="36" r="12" fill="#f97316" stroke="#c2410c" strokeWidth="2.2" />
          <circle cx="31" cy="36" r="6" fill="#fed7aa" />
          <circle cx="89" cy="36" r="6" fill="#fed7aa" />
          {/* Baş */}
          <ellipse cx="60" cy="64" rx="37" ry="33" fill="#fb923c" stroke="#c2410c" strokeWidth="2.4" />
          {/* Kaplan çizgileri */}
          <g stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round">
            <path d="M60 32 V42 M51 34 L54 42 M69 34 L66 42" />
            <path d="M24 58 L33 60 M25 68 L34 68 M96 58 L87 60 M95 68 L86 68" />
          </g>
          {/* Şampiyonluk alın bandı */}
          <path d="M28 48 Q60 41 92 48 L91 54 Q60 47 29 54 Z" fill="#4f46e5" />
          <path d="M60 42 L62 46 L66 47 L63 50 L64 54 L60 52 L56 54 L57 50 L54 47 L58 46 Z" fill="#fde047" />
          {/* Krem ağızlık */}
          <ellipse cx="60" cy="75" rx="20" ry="14" fill="#fffbeb" />
          <Eyes lx={45} rx={75} y={60} r={5.4} happy={happy} mood={mood} />
          <path d="M55 68 Q60 65 65 68 L60 73 Z" fill="#1e293b" />
          <Mouth cx={60} y={79} speaking={speaking} mood={mood} stroke="#7c2d12" w={10} />
        </g>
      );

    default:
      return (
        <g>
          <circle cx="60" cy="60" r="56" fill="#eef2ff" />
          <text x="60" y="76" textAnchor="middle" fontSize="54">
            {emoji || '🐱'}
          </text>
        </g>
      );
  }
}

export function AnimatedAvatar({
  emoji,
  motion = 'idle',
  mood = null,
  size = 'md',
  speaking = false,
  nudge = false,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const resolvedMood =
    mood ||
    (speaking
      ? 'talking'
      : motion === 'success' || motion === 'unlock'
        ? 'celebrating'
        : motion === 'wrong'
          ? 'encouraging'
          : 'idle');
  const resolvedMotion =
    mood === 'celebrating'
      ? 'celebrating'
      : mood === 'thinking'
        ? 'thinking'
        : mood === 'encouraging'
          ? 'encouraging'
          : mood === 'talking' || speaking
            ? 'talking'
            : motion;
  const motionClass = `avatar-motion avatar-motion-${resolvedMotion}${nudge ? ' helper-nudge' : ''}`;
  const isHappy = resolvedMood === 'celebrating' || motion === 'success' || motion === 'unlock';

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-2xl select-none shrink-0 ${sizeClass} ${className}`}
      aria-hidden="true"
    >
      {(motion === 'unlock' || motion === 'success' || resolvedMood === 'celebrating') && (
        <span className="avatar-sparkle pointer-events-none absolute -inset-1 rounded-full" />
      )}
      <span className={`${motionClass} inline-flex items-center justify-center w-full h-full`}>
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible drop-shadow-xs">
          <MascotIllustration
            emoji={emoji}
            uid={uid}
            speaking={speaking}
            happy={isHappy}
            mood={resolvedMood}
          />
          <MoodOverlay mood={resolvedMood} />
        </svg>
      </span>
    </span>
  );
}
