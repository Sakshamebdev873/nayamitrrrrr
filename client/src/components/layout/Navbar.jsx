import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, MessageSquare, X } from 'lucide-react';
import { getSessionUser } from '@/api/auth';
import { ROUTES } from '@/constants/routes';
import logoScalesBlue from '@/assets/images/brand/logo-scales-blue.png';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const NAV_LINKS = [
  { to: ROUTES.tools, label: 'Tools' },
  { to: ROUTES.nearbyHelp, label: 'Nearby Help' },
  { to: ROUTES.safetyHub, label: 'Safety Hub' },
  { to: ROUTES.constitution, label: 'Constitution' },
  { to: ROUTES.stateLaws, label: 'State Laws' },
];

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);
  return now;
}

function ClockBar() {
  const now = useClock();
  return (
    <div className="flex w-full gap-8 bg-black/80 px-5 py-1 text-[13px] font-light text-white tabular-nums md:px-10">
      <time dateTime={now.toISOString()}>{now.toLocaleTimeString()}</time>
      <span>{DAYS[now.getDay()]}</span>
    </div>
  );
}

function Logo() {
  return (
    <Link to={ROUTES.home} className="group flex items-center gap-3 text-gray-800">
      <img
        src={logoScalesBlue}
        alt=""
        className="h-[30px] w-[37.5px] transition-transform duration-300 group-hover:-rotate-6"
      />
      <span className="text-[22px] leading-none font-bold sm:text-[24px]">Nyay Mitra</span>
    </Link>
  );
}

const linkClass = ({ isActive }) =>
  `relative rounded-lg px-3 py-2 text-[15px] font-medium transition-colors duration-200 ${
    isActive ? 'text-blue-700' : 'text-gray-800 hover:text-blue-700'
  }`;

function NavItem({ to, label }) {
  // Hash links ("/#tools") point into the home page, so they never show as "active".
  if (to.includes('#')) {
    return (
      <Link to={to} className={linkClass({ isActive: false })}>
        {label}
      </Link>
    );
  }
  return (
    <NavLink to={to} className={linkClass} end>
      {label}
    </NavLink>
  );
}

export function Navbar() {
  const { pathname, hash } = useLocation();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const isAuthPage = pathname === ROUTES.login || pathname === ROUTES.signup;

  // Re-check the session on navigation so the header reflects login/logout.
  useEffect(() => {
    let cancelled = false;
    getSessionUser().then((u) => !cancelled && setUser(u));
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Close the mobile menu after navigating.
  useEffect(() => setMenuOpen(false), [pathname, hash]);

  if (isAuthPage) {
    const onLogin = pathname === ROUTES.login;
    return (
      <>
        <ClockBar />
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-7 md:px-10">
          <Logo />
          <p className="m-0 flex items-center gap-2 text-sm text-gray-600">
            {onLogin ? "Don't have an account?" : 'Already have an account?'}
            <Link to={onLogin ? ROUTES.signup : ROUTES.login} className="font-semibold text-blue-600 hover:text-blue-800">
              {onLogin ? 'Sign Up' : 'Log In'}
            </Link>
          </p>
        </div>
      </>
    );
  }

  const authActions = user ? (
    <Link
      to={ROUTES.chat(user.id)}
      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-px hover:bg-blue-500 hover:shadow-md"
    >
      <MessageSquare className="h-4 w-4" aria-hidden="true" />
      Open Assistant
    </Link>
  ) : (
    <>
      <Link
        to={ROUTES.login}
        className="rounded-xl px-4 py-2.5 font-medium text-blue-700 transition-colors duration-200 hover:bg-blue-100"
      >
        Log In
      </Link>
      <Link
        to={ROUTES.signup}
        className="rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-px hover:bg-blue-500 hover:shadow-md"
      >
        Sign Up
      </Link>
    </>
  );

  return (
    <>
      <ClockBar />
      <header className="sticky top-0 z-50 w-full rounded-b-[10px] bg-gray-200/95 text-gray-800 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-gray-200/85">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 md:px-10">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavItem key={link.to} {...link} />
            ))}
          </nav>

          <div className="hidden items-center gap-2 sm:flex">{authActions}</div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-800 transition-colors hover:bg-gray-300 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.nav
              id="mobile-menu"
              aria-label="Mobile"
              className="overflow-hidden lg:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="flex flex-col gap-1 border-t border-gray-300 px-5 py-3">
                {NAV_LINKS.map((link) => (
                  <NavItem key={link.to} {...link} />
                ))}
                <div className="mt-2 flex flex-wrap gap-2 sm:hidden">{authActions}</div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
