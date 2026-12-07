/**
 * Alama landing page — self-hosted media manifest.
 *
 * All photos are served from /images/ (public/images/) so they satisfy the
 * CSP img-src 'self' directive. Sources are Pexels photos (Pexels License,
 * free to use; attribution documented in src/data/imageCredits.js).
 *
 * Responsive widths were exported from the source photos as AVIF + WebP.
 * width/height below are the intrinsic dimensions of the source photo and are
 * used by the browser to reserve space before the image loads (CLS prevention).
 */

const img = (id) => `/images/${id}`;

export const landingMedia = {
  // ------------------------------------------------------------------
  // Hero — Ken Burns background photo (classroom)
  // ------------------------------------------------------------------
  heroClassroom: {
    id: '34211750',
    alt: 'African secondary school students collaborating in a classroom',
    width: 6016,
    height: 4016,
    avif: `${img('34211750-800.avif')}`,
    webp: `${img('34211750-800.webp')}`,
    avifSrcSet: [
      `${img('34211750-400.avif')} 400w`,
      `${img('34211750-800.avif')} 800w`,
      `${img('34211750-1600.avif')} 1600w`,
    ].join(', '),
    webpSrcSet: [
      `${img('34211750-400.webp')} 400w`,
      `${img('34211750-800.webp')} 800w`,
      `${img('34211750-1600.webp')} 1600w`,
    ].join(', '),
  },

  // ------------------------------------------------------------------
  // Problem vs Solution strip — parallax photo (paperwork)
  // ------------------------------------------------------------------
  paperwork: {
    id: '6207367',
    alt: 'Teacher reviewing paperwork at a desk',
    width: 4016,
    height: 6016,
    avif: `${img('6207367-800.avif')}`,
    webp: `${img('6207367-800.webp')}`,
    avifSrcSet: [
      `${img('6207367-400.avif')} 400w`,
      `${img('6207367-800.avif')} 800w`,
    ].join(', '),
    webpSrcSet: [
      `${img('6207367-400.webp')} 400w`,
      `${img('6207367-800.webp')} 800w`,
    ].join(', '),
  },

  // ------------------------------------------------------------------
  // Sample Report showcase — parallax photo (report writing / test papers)
  // ------------------------------------------------------------------
  testPapers: {
    id: '6683448',
    alt: 'Graded test papers on a teacher desk',
    width: 4016,
    height: 6016,
    avif: `${img('6683448-800.avif')}`,
    webp: `${img('6683448-800.webp')}`,
    avifSrcSet: [
      `${img('6683448-400.avif')} 400w`,
      `${img('6683448-800.avif')} 800w`,
    ].join(', '),
    webpSrcSet: [
      `${img('6683448-400.webp')} 400w`,
      `${img('6683448-800.webp')} 800w`,
    ].join(', '),
  },

  // ------------------------------------------------------------------
  // How It Works — parallax photo (classroom scene)
  // ------------------------------------------------------------------
  classroomScene: {
    id: '28593051',
    alt: 'Students and teacher in a bright classroom',
    width: 6016,
    height: 4016,
    avif: `${img('28593051-800.avif')}`,
    webp: `${img('28593051-800.webp')}`,
    avifSrcSet: [
      `${img('28593051-400.avif')} 400w`,
      `${img('28593051-800.avif')} 800w`,
    ].join(', '),
    webpSrcSet: [
      `${img('28593051-400.webp')} 400w`,
      `${img('28593051-800.webp')} 800w`,
    ].join(', '),
  },

  // ------------------------------------------------------------------
  // Pricing — Ken Burns photo (school leader)
  // ------------------------------------------------------------------
  schoolLeader: {
    id: '5905757',
    alt: 'School leader smiling in an office',
    width: 6016,
    height: 4016,
    avif: `${img('5905757-800.avif')}`,
    webp: `${img('5905757-800.webp')}`,
    avifSrcSet: [
      `${img('5905757-400.avif')} 400w`,
      `${img('5905757-800.avif')} 800w`,
    ].join(', '),
    webpSrcSet: [
      `${img('5905757-400.webp')} 400w`,
      `${img('5905757-800.webp')} 800w`,
    ].join(', '),
  },

  // ------------------------------------------------------------------
  // Features — animated mesh (no photo, gradient only)
  // ------------------------------------------------------------------
  mesh: null,

  // ------------------------------------------------------------------
  // Teacher on phone — optional section accent
  // ------------------------------------------------------------------
  teacherPhone: {
    id: '5428001',
    alt: 'Teacher checking a smartphone in a classroom',
    width: 3807,
    height: 5710,
    avif: `${img('5428001-800.avif')}`,
    webp: `${img('5428001-800.webp')}`,
    avifSrcSet: [
      `${img('5428001-400.avif')} 400w`,
      `${img('5428001-800.avif')} 800w`,
    ].join(', '),
    webpSrcSet: [
      `${img('5428001-400.webp')} 400w`,
      `${img('5428001-800.webp')} 800w`,
    ].join(', '),
  },
};
