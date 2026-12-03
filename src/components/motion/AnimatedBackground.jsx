import usePrefersReducedMotion from './usePrefersReducedMotion.js';

export default function AnimatedBackground({
  media,
  variant = 'photo',
  className = '',
  overlayClassName = 'bg-navy-950/85',
  priority = false,
  children,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (variant === 'mesh' || !media) {
    return (
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`.trim()}
        aria-hidden="true"
      >
        <div className="alama-mesh" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/10 via-transparent to-navy-950/40" />
        {children}
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`.trim()}
      aria-hidden="true"
    >
      <div className={`absolute -inset-[4%] ${prefersReducedMotion ? '' : 'alama-kenburns'}`}>
        <picture className="block h-full w-full">
          <source type="image/avif" srcSet={media.avifSrcSet || media.avif} sizes="100vw" />
          <source type="image/webp" srcSet={media.webpSrcSet || media.webp} sizes="100vw" />
          <img
            src={media.webp}
            alt=""
            width={media.width}
            height={media.height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchpriority={priority ? 'high' : undefined}
            className="h-full w-full object-cover"
          />
        </picture>
      </div>
      <div className={`absolute inset-0 ${overlayClassName}`.trim()} />
      {children}
    </div>
  );
}
