import { Link, useLocation } from 'react-router';
import { ROUTES } from '@/constants/routes';

const LINKS = [
  { to: ROUTES.contact, label: 'Contact' },
  { to: ROUTES.safetyHub, label: 'Helplines' },
  { to: ROUTES.nearbyHelp, label: 'Nearby Help' },
  { to: ROUTES.settleOutOfCourt, label: 'Settle Out of Court' },
  { to: ROUTES.survey, label: 'Survey' },
];

export function Footer() {
  const { pathname } = useLocation();
  if (pathname === ROUTES.login || pathname === ROUTES.signup) return null;

  return (
    <footer className="flex flex-col gap-3 bg-gray-200 px-5 py-7 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between md:px-[60px]">
      <div className="flex flex-col gap-1">
        <span className="font-bold text-gray-800">Nyay Mitra</span>
        <span>Legal information, not legal representation.</span>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="transition-colors hover:text-blue-700 hover:underline">
            {link.label}
          </Link>
        ))}
        <span className="text-gray-500">&copy; {new Date().getFullYear()} Nyay Mitra</span>
      </nav>
    </footer>
  );
}
