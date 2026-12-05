import { useEffect, useRef, useState } from 'react';

/**
 * YouTube-style auto-hide for the mobile header + tab bar.
 * Mobile only in effect: the bars it controls already carry `lg:hidden`.
 * - Hide on scroll down (past 64px, tolerance 8px so tiny scrolls don't flicker).
 * - Show immediately on any upward scroll, and always at the top (scrollY <= 8).
 * - Frozen while a sheet/modal/overlay is open: scroll events are ignored.
 * Transform only — no layout shift. Reduced motion is handled in index.css
 * (transition removed under prefers-reduced-motion).
 */
export function useHideBarsOnScroll(frozen: boolean, view: string): boolean {
  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);
  const hiddenRef = useRef(false);
  const frozenRef = useRef(frozen);
  frozenRef.current = frozen;

  useEffect(() => {
    // View change resets scroll to top (App.tsx window.scrollTo(0, 0)) —
    // bars always come back on navigation.
    lastYRef.current = window.scrollY;
    if (hiddenRef.current) {
      hiddenRef.current = false;
      setHidden(false);
    }
  }, [view]);

  useEffect(() => {
    const onScroll = () => {
      if (frozenRef.current) return;
      const y = window.scrollY;
      const lastY = lastYRef.current;
      const delta = y - lastY;
      lastYRef.current = y;
      if (y <= 8) {
        if (hiddenRef.current) {
          hiddenRef.current = false;
          setHidden(false);
        }
        return;
      }
      if (delta <= -2) {
        if (hiddenRef.current) {
          hiddenRef.current = false;
          setHidden(false);
        }
      } else if (delta >= 8 && y > 64) {
        if (!hiddenRef.current) {
          hiddenRef.current = true;
          setHidden(true);
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return hidden;
}
