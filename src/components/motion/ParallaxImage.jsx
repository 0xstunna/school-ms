import useInView from './useInView.js';
import useParallax from './useParallax.js';
import usePrefersReducedMotion from './usePrefersReducedMotion.js';

export default function ParallaxImage({
  media,
  alt,
  className = '',
  imgClassName = '',
  sizes = '100vw',
  priority = false,
  parallax = true,
  strength = 18,
  mask = false,
  objectPosition = 'center',
  overlayClassName = '',
  aspect = 'aspect-[4/3]',
  children,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [inViewRef, inView] = useInView({ threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  const parallaxRef = useParallax({ strength, disabled: !parallax || !media });
  const visible = inView || prefersReducedMotion;

  if (!media) return null;

  return (
    <div ref={inViewRef} className={`relative overflow-hidden ${aspect} ${className}`.trim()}>
      <div
        ref={parallaxRef}
        className="absolute inset-0"
        style={{ '--parallax-y': '0px' }}
      >
        <picture className="block h-full w-full">
          <source
            type="image/avif"
            srcSet={media.avifSrcSet || media.avif}
            sizes={sizes}
          />
          <source
            type="image/webp"
            srcSet={media.webpSrcSet || media.webp}
            sizes={sizes}
          />
          <img
            src={media.webp}
            alt={alt ?? media.alt ?? ''}
            width={media.width}
            height={media.height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchpriority={priority ? 'high' : undefined}
            className={`h-full w-full object-cover ${parallax ? 'alama-parallax-img' : ''} ${
              mask ? `alama-mask ${visible ? 'is-visible' : ''}` : ''
            } ${imgClassName}`.trim()}
            style={{ objectPosition }}
          />
        </picture>
      </div>

      {overlayClassName && (
        <div className={`absolute inset-0 ${overlayClassName}`} aria-hidden="true" />
      )}
      {children}
    </div>
  );
}
