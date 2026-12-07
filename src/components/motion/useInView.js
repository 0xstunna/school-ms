import { useEffect, useRef, useState } from 'react';

export default function useInView({
  threshold = 0.15,
  rootMargin = '0px 0px -8% 0px',
  once = true,
} = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    // Reveal above-the-fold content immediately so it is never left hidden by
    // a delayed or throttled observer callback (e.g. background tabs).
    // The CSS transition still plays, giving a gentle entrance on first paint.
    const rect = node.getBoundingClientRect();
    const viewportHeight = window.innerHeight || 0;
    if (rect.top < viewportHeight && rect.bottom > 0) {
      setInView(true);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, inView];
}
