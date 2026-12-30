import { useEffect } from 'react';

// Uses native browser Scroll-Driven Animations where supported (zero JS overhead on Chrome/Edge).
// Falls back to passive rAF --scroll-p only on older browsers.
export function useScrollProgress(): void {
  useEffect(() => {
    if (typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()')) {
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(window.innerHeight, 700);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      document.documentElement.style.setProperty('--scroll-p', progress.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      document.documentElement.style.removeProperty('--scroll-p');
    };
  }, []);
}
