import { motion } from 'framer-motion';
import { EASE } from '@/constants/motion';
import { EYEBROW_CLASS } from '@/constants/styles';

/**
 * Consistent page intro used across tool pages: eyebrow, title, description and
 * an optional slot (search box, actions) on the right.
 *
 * `width` should match the max-width of the page's main content column, so the
 * title and the content below it share one left edge.
 */
export function PageHeader({ eyebrow, title, description, children, icon: Icon, width = 'max-w-[1320px]' }) {
  return (
    <header className="bg-gray-100 px-5 py-12 md:px-[60px] md:py-16">
      <motion.div
        className={`mx-auto flex w-full ${width} flex-col gap-6 md:flex-row md:items-end md:justify-between`}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className="flex max-w-3xl flex-col gap-3">
          {eyebrow && (
            <span className={`${EYEBROW_CLASS} flex items-center gap-2`}>
              {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {eyebrow}
            </span>
          )}
          <h1 className="m-0 text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-balance text-gray-800 md:text-[42px]">
            {title}
          </h1>
          {description && <p className="m-0 text-base leading-relaxed text-gray-600 md:text-lg">{description}</p>}
        </div>
        {children && <div className="w-full md:w-auto">{children}</div>}
      </motion.div>
    </header>
  );
}
