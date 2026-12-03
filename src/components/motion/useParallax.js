import { useEffect, useRef } from 'react';
import usePrefersReducedMotion from './usePrefersReducedMotion.js';

export default function useParallax({ strength = 18, disabled = false } = {}) {
  const ref = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || disabled || prefersReducedMotion) return undefined;
    if (typeof window === 'undefined') return undefined;

    const mobileQuery = window.matchMedia('(max-width: 767px)');
    let frame = 0;

    const update = () => {
      frame = 0;
      if (mobileQuery.matches) {
        node.style.setProperty('--parallax-y', '0px');
        return;
      }

      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const elementCenter = rect.top + rect.height / 2;
      const progress = Math.max(
        -1,
        Math.min(1, (elementCenter - viewportHeight / 2) / (viewportHeight / 2 + rect.height / 2))
      );

      node.style.setProperty('--parallax-y', `${(progress * strength).toFixed(2)}px`);
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    mobileQuery.addEventListener?.('change', requestUpdate);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      mobileQuery.removeEventListener?.('change', requestUpdate);
    };
  }, [disabled, prefersReducedMotion, strength]);

  return ref;
}
