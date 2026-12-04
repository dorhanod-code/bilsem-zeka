export function AnimatedAvatar({
  emoji,
  motion = 'idle',
  size = 'md',
  className = '',
}) {
  const sizeClass =
    size === 'lg'
      ? 'w-24 h-24 text-6xl'
      : size === 'sm'
      ? 'w-10 h-10 text-2xl'
      : 'w-14 h-14 text-3xl';

  if (emoji === '🐱') {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-2xl select-none relative ${sizeClass} ${className}`}
        role="img"
        aria-label="Konuşan kedi avatarı"
      >
        {motion === 'unlock' && (
          <span className="absolute inset-0 rounded-2xl border-2 border-amber-300 avatar-sparkle" />
        )}
        <svg
          viewBox="0 0 100 100"
          className={`avatar-motion avatar-motion-${motion} w-[82%] h-[82%] overflow-visible`}
          aria-hidden="true"
        >
          <path d="M22 36L17 12l24 17" fill="#cbd5e1" stroke="#475569" strokeWidth="4" strokeLinejoin="round" />
          <path d="M78 36l5-24-24 17" fill="#cbd5e1" stroke="#475569" strokeWidth="4" strokeLinejoin="round" />
          <path d="M22 32C28 20 72 20 78 32v34c0 18-12 26-28 26S22 84 22 66z" fill="#e2e8f0" stroke="#475569" strokeWidth="4" />
          <path d="M26 28l-4-10 11 8M74 28l4-10-11 8" fill="#fda4af" />
          <ellipse cx="38" cy="54" rx="5" ry="7" fill="#334155" />
          <ellipse cx="62" cy="54" rx="5" ry="7" fill="#334155" />
          <circle cx="39" cy="52" r="1.5" fill="#fff" />
          <circle cx="63" cy="52" r="1.5" fill="#fff" />
          <path d="M46 62l4-3 4 3-4 4z" fill="#fb7185" />
          <path d="M50 66c0 5-7 7-10 3M50 66c0 5 7 7 10 3" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 64H8M23 72H6M78 64h14M77 72h16" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-2xl select-none relative ${sizeClass} ${className}`}
      role="img"
      aria-label="Eğlenceli profil avatarı"
    >
      {motion === 'unlock' && (
        <span className="absolute inset-0 rounded-2xl border-2 border-amber-300 avatar-sparkle" />
      )}
      <span className={`avatar-motion avatar-motion-${motion}`} aria-hidden="true">
        {emoji}
      </span>
    </span>
  );
}
