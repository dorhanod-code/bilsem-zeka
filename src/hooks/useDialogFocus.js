import { useEffect } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([type="hidden"]):not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function useDialogFocus(dialogRef, enabled = true) {
  useEffect(() => {
    const dialog = enabled ? dialogRef.current : null;
    if (!dialog) return undefined;

    const previousFocus = document.activeElement;
    const getFocusableElements = () => Array.from(
      dialog.querySelectorAll(FOCUSABLE_SELECTOR),
    ).filter((element) => {
      const style = window.getComputedStyle(element);
      return !element.closest('[hidden], [aria-hidden="true"]')
        && style.display !== 'none'
        && style.visibility !== 'hidden'
        && element.getClientRects().length > 0;
    });

    const focusableElements = getFocusableElements();
    (focusableElements[0] || dialog).focus();

    const handleTab = (event) => {
      if (event.key !== 'Tab') return;

      const currentFocusableElements = getFocusableElements();
      if (currentFocusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = currentFocusableElements[0];
      const last = currentFocusableElements[currentFocusableElements.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleTab);
    return () => {
      document.removeEventListener('keydown', handleTab);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [dialogRef, enabled]);
}
