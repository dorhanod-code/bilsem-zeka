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
