import { motion } from 'framer-motion';

/**
 * Modern, professional section title component.
 * - Single solid color for all words (no two-tone/double colors).
 * - Smooth entrance animation with subtle slide-up and animated accent line.
 */
export default function SectionTitle({
  title,
  align = 'left',
  size = 'lg',
  className = '',
  light = false,
}) {
  if (!title) return null;

  const isCenter = align === 'center';
  const alignClass = isCenter ? 'text-center items-center mx-auto' : 'text-left items-start';
  const sizeClass =
    size === 'md'
      ? 'text-2xl sm:text-3xl font-extrabold tracking-tight'
      : 'section-title text-3xl sm:text-4xl font-extrabold tracking-tight';

  const textColor = light ? 'text-white' : 'text-primary-900';
  const barColor = light ? 'bg-white/70' : 'bg-primary-600';

  return (
    <div className={`relative flex flex-col ${alignClass} ${className}`.trim()}>
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`${sizeClass} ${textColor} leading-tight`}
      >
        {title}
      </motion.h2>

      <motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className={`mt-3.5 h-1 w-12 rounded-full ${barColor} ${
          isCenter ? 'origin-center' : 'origin-left'
        }`}
        aria-hidden
      />
    </div>
  );
}
