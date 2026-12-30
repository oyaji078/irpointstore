import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Lightweight once-only IntersectionObserver (unobserves immediately after reveal for 60fps scroll)
export function useReveal(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 },
    );

    for (const node of nodes) {
      node.classList.remove('is-visible');
      observer.observe(node);
    }

    return () => {
      observer.disconnect();
    };
  }, [pathname]);
}
