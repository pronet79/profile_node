import { useEffect, useRef, useState } from 'react';

/*
  Subtle cursor accent: a small dot + a lagging ring that grows over
  interactive elements. Disabled on touch devices and when the user
  prefers reduced motion — in those cases the native cursor is untouched.
*/
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    setEnabled(true);

    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
    let raf;
    let shown = false; // stay hidden at (0,0) until the first real mouse move

    const onMove = (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      if (!shown) { shown = true; ringX = mouseX; ringY = mouseY; dotRef.current && (dotRef.current.style.visibility = 'visible'); ringRef.current && (ringRef.current.style.visibility = 'visible'); }
      if (dotRef.current) dotRef.current.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    };
    const loop = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (ringRef.current) ringRef.current.style.transform = `translate(${ringX}px, ${ringY}px)`;
      raf = requestAnimationFrame(loop);
    };

    // One delegated listener instead of a MutationObserver that re-queried
    // and re-bound every interactive element on each DOM change.
    const SELECTOR = 'a, button, input, textarea, select, label, [role="button"]';
    const onOver = (e) => {
      ringRef.current?.classList.toggle('cursor-ring--active', !!e.target.closest?.(SELECTOR));
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('pointerover', onOver);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;
  return (
    <>
      <div ref={dotRef} className="cursor-dot" style={{ visibility: 'hidden' }} aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" style={{ visibility: 'hidden' }} aria-hidden="true" />
    </>
  );
}
