import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { EASE } from '@/constants/motion';
import logoScalesGold from '@/assets/images/brand/logo-scales-gold.png';

const ACCOUNT_BENEFITS = [
  'Your conversations with the legal assistant are saved',
  'Case Helper guides are kept in your case history',
  'Free to use, with no fees at any step',
];

/**
 * Shared frame for the login and signup pages: a blue panel quoting the
 * constitutional promise of equal justice, beside the page's form.
 */
export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex flex-1 justify-center px-4 py-8 sm:px-6 md:py-12">
      <div className="grid w-full max-w-[1080px] overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_rgba(30,64,175,0.14)] ring-1 ring-gray-200 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <aside className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-blue-600 p-10 text-white lg:flex xl:p-12">
          {/* The brand's scales, oversized and faint, behind the quote. */}
          <img
            src={logoScalesGold}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-10 w-[360px] opacity-[0.12] select-none"
          />

          <motion.figure
            className="relative m-0"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          >
            <span aria-hidden="true" className="block text-[88px] leading-[0.6] font-extrabold text-blue-300">
              &ldquo;
            </span>
            <blockquote className="m-0 mt-4 text-[26px] leading-[1.3] font-semibold tracking-[-0.01em] xl:text-[28px]">
              Opportunities for securing justice are not denied to any citizen by reason of economic or other
              disabilities.
            </blockquote>
            <figcaption className="mt-5 text-sm text-blue-100">
              Article 39A, Constitution of India: equal justice and free legal aid
            </figcaption>
          </motion.figure>

          <div className="relative">
            <p className="m-0 mb-3 text-sm font-semibold text-white">With an account</p>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {ACCOUNT_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-[15px] text-blue-50">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-200" aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className="flex flex-col justify-center px-6 py-10 sm:px-10 md:px-14 md:py-14">
          <div className="mx-auto w-full max-w-[460px]">
            <header className="mb-8">
              <h1 className="m-0 text-[28px] leading-tight font-extrabold tracking-[-0.02em] text-gray-800 md:text-[32px]">
                {title}
              </h1>
              <p className="m-0 mt-2 text-gray-600">{subtitle}</p>
            </header>
            {children}
            {footer && <div className="mt-8 border-t border-gray-200 pt-6 text-center text-sm text-gray-600">{footer}</div>}
          </div>
        </section>
      </div>
    </div>
  );
}

/** The form-level error box shown under an auth form after a failed submit. */
export function AuthError({ children }) {
  if (!children) return null;
  return (
    <motion.p
      role="alert"
      className="m-0 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {children}
    </motion.p>
  );
}

/** The primary submit button for an auth form. */
export function AuthSubmit({ isSubmitting, children, pendingLabel }) {
  return (
    <motion.button
      type="submit"
      disabled={isSubmitting}
      whileTap={{ scale: 0.98 }}
      className="mt-1 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
    >
      {isSubmitting ? pendingLabel : children}
    </motion.button>
  );
}
