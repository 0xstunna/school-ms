import { useCallback, useEffect, useRef } from 'react';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * useCursorGlow — reusable "easy read" cursor glow primitive.
 *
 * Runs a requestAnimationFrame lerp loop (no React state for the pointer) and
 * writes hero-relative coordinates to CSS custom properties on the container:
 *
 *   --glow-x / --glow-y          cursor position, relative to the container
 *
 * Text elements registered with `registerText` additionally receive their own
 * offset from the container so `background-clip: text` gradients can position
 * the glow correctly inside each text node:
 *
 *   --glow-text-x / --glow-text-y
 *
 * Add the `cursor-glow-halo` child and the `cursor-glow-text` class (see
 * src/index.css) to opt into the visual treatment. The hook toggles
 * `data-glow-enabled` (pointer/reduced-motion support) and `data-glow-active`
 * (cursor currently inside) on the container so CSS can fade the glow.
 *
 * Usage:
 *   const { containerRef, registerText } = useCursorGlow({ radius: 200 });
 *   <section ref={containerRef}>
 *     <div className="cursor-glow-halo" aria-hidden="true" />
 *     <h1 ref={registerText} className="cursor-glow-text">...</h1>
 *   </section>
 */
export default function useCursorGlow({ radius = 200, lerp = 0.15, enabled = true } = {}) {
  const containerRef = useRef(null);
  const textElsRef = useRef(new Set());

  const registerText = useCallback((element) => {
    if (element) textElsRef.current.add(element);
    // React calls refs with null on unmount; disconnected nodes are pruned on
    // the next measurement, so there is no need to track them individually.
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled || typeof window === 'undefined') return undefined;

    const finePointer = window.matchMedia(FINE_POINTER_QUERY);
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);

    container.style.setProperty('--glow-radius', `${radius}px`);

    let rafId = 0;
    let targetX = null;
    let targetY = null;
    let currentX = 0;
    let currentY = 0;

    const measureOffsets = () => {
      const containerRect = container.getBoundingClientRect();
      for (const element of Array.from(textElsRef.current)) {
        if (!element.isConnected) {
          textElsRef.current.delete(element);
          continue;
        }
        const rect = element.getBoundingClientRect();
        element.style.setProperty('--glow-text-x', `${(rect.left - containerRect.left).toFixed(2)}px`);
        element.style.setProperty('--glow-text-y', `${(rect.top - containerRect.top).toFixed(2)}px`);
      }
    };

    const tick = () => {
      rafId = 0;
      if (targetX === null || targetY === null) return;

      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;

      container.style.setProperty('--glow-x', `${currentX.toFixed(2)}px`);
      container.style.setProperty('--glow-y', `${currentY.toFixed(2)}px`);

      // Keep ticking until the eased position has essentially caught up.
      if (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event) => {
      if (!container.hasAttribute('data-glow-enabled')) return;

      const rect = container.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;

      if (!container.hasAttribute('data-glow-active')) {
        // Start at the cursor so the glow does not fly in from the origin.
        currentX = targetX;
        currentY = targetY;
        measureOffsets();
        container.setAttribute('data-glow-active', 'true');
      }

      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const stopGlow = () => {
      targetX = null;
      targetY = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      container.removeAttribute('data-glow-active');
    };

    const syncSupport = () => {
      const supported = finePointer.matches && !reducedMotion.matches;
      container.toggleAttribute('data-glow-enabled', supported);
      if (!supported) stopGlow();
      measureOffsets();
    };

    syncSupport();
    measureOffsets();

    // Re-measure after the entrance transition and once webfonts settle, since
    // both can move the registered text relative to the container.
    const remeasureTimer = window.setTimeout(measureOffsets, 900);
    if (document.fonts?.ready) {
      document.fonts.ready.then(measureOffsets).catch(() => {});
    }

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', stopGlow);
    window.addEventListener('resize', measureOffsets);
    finePointer.addEventListener?.('change', syncSupport);
    reducedMotion.addEventListener?.('change', syncSupport);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(remeasureTimer);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', stopGlow);
      window.removeEventListener('resize', measureOffsets);
      finePointer.removeEventListener?.('change', syncSupport);
      reducedMotion.removeEventListener?.('change', syncSupport);
      container.removeAttribute('data-glow-enabled');
      container.removeAttribute('data-glow-active');
    };
  }, [enabled, lerp, radius]);

  return { containerRef, registerText };
}
