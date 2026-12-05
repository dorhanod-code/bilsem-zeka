import { useEffect } from 'react';

const OPTION_KEYS = ['a', 'b', 'c', 'd', 'e'];

export function useGameKeyboard({
  enabled = true,
  options = [],
  canSelect = true,
  canNext = false,
  onSelect,
  onNext,
}) {
  useEffect(() => {
    if (!enabled) return undefined;

    const handleKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();

      if (canNext && (key === 'enter' || key === ' ')) {
        event.preventDefault();
        onNext?.();
        return;
      }

      if (!canSelect || !options?.length || !onSelect) return;

      const digitIndex = Number(key) - 1;
      if (Number.isInteger(digitIndex) && digitIndex >= 0 && digitIndex < options.length) {
        event.preventDefault();
        onSelect(options[digitIndex].id);
        return;
      }

      const letterIndex = OPTION_KEYS.indexOf(key);
      if (letterIndex >= 0 && letterIndex < options.length) {
        event.preventDefault();
        onSelect(options[letterIndex].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, options, canSelect, canNext, onSelect, onNext]);
}
