import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';

const SIZE_MAP = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth,
  size = 'md',
  flush = false,
  closeOnBackdrop = false,
}) {
  const widthClass = maxWidth || SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm"
          onClick={closeOnBackdrop && onClose ? onClose : undefined}
        >
          <motion.div
            initial={{ scale: 0.98, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className={`bg-white dark:bg-gray-800 rounded-t-2xl sm:rounded-2xl shadow-2xl w-full ${widthClass} max-h-[92vh] sm:max-h-[90vh] overflow-hidden flex flex-col`}
          >
            <div className="flex items-start justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
              <div className="min-w-0 pr-2">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white truncate">{title}</h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={!onClose}
                className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white rounded-lg shrink-0 disabled:opacity-40"
              >
                <FaTimes />
              </button>
            </div>
            <div
              className={
                flush
                  ? 'flex min-h-0 flex-1 flex-col overflow-hidden'
                  : 'p-4 sm:p-6 overflow-y-auto overscroll-contain'
              }
            >
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
