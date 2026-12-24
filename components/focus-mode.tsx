'use client';

import { useEffect } from 'react';

/**
 * Records whether the last interaction was a pointer or a keyboard. CSS uses it to hide the
 * decorative focus box after a tap/click, while keyboard users keep the full :focus-visible ring.
 */
export function FocusModality() {
  useEffect(() => {
    const root = document.documentElement;
    const onPointer = () => { root.dataset.input = 'pointer'; };
    const onKey = (event: KeyboardEvent) => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey) root.dataset.input = 'keyboard';
    };
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, []);
  return null;
}
