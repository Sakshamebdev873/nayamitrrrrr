import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { EASE } from '@/constants/motion';

export function AppLayout() {
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const isNavigating = navigation.state === 'loading';

  return (
    <div className="flex min-h-screen flex-col">
      {/* Thin top progress bar while a lazy page / loader is in flight. */}
      <div
        aria-hidden="true"
        className={`fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-blue-500 transition-transform duration-500 ease-out ${
          isNavigating ? 'scale-x-75' : 'scale-x-0'
        }`}
      />
      <a
        href="#main"
        className="sr-only z-[70] rounded-md bg-blue-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar />
      <motion.main
        id="main"
        key={pathname}
        className="flex flex-1 flex-col"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        <Outlet />
      </motion.main>
      <Footer />
      {/* Scrolls to top on navigation and restores position on back/forward. */}
      <ScrollRestoration />
    </div>
  );
}
