import useInView from './useInView.js';
import usePrefersReducedMotion from './usePrefersReducedMotion.js';

const DISTANCES = {
  none: '0px',
  sm: '12px',
  md: '20px',
  lg: '28px',
};

export default function Reveal({
  as: Component = 'div',
  children,
  className = '',
  delay = 0,
  distance = 'md',
  direction = 'up',
  once = true,
  threshold = 0.15,
  rootMargin = '0px 0px -8% 0px',
  style,
  ...rest
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [ref, inView] = useInView({ threshold, rootMargin, once });
  const offset = DISTANCES[distance] ?? distance;

  const translateX =
    direction === 'left' ? `-${offset}` : direction === 'right' ? offset : '0px';
  const translateY =
    direction === 'up' ? offset : direction === 'down' ? `-${offset}` : '0px';

  return (
    <Component
      ref={ref}
      className={`alama-reveal ${inView || prefersReducedMotion ? 'is-visible' : ''} ${className}`.trim()}
      style={{
        '--reveal-delay': `${delay}ms`,
        '--reveal-x': translateX,
        '--reveal-y': translateY,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Component>
  );
}
