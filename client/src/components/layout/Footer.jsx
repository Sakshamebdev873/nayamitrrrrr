import React from 'react';
import { Link, useLocation } from 'react-router';

export function Footer() {
  const { pathname } = useLocation();

  if (pathname === '/chat' || pathname === '/login' || pathname === '/signup') {
    return null;
  }

  return (
    <footer className="flex flex-col gap-2 bg-gray-200 px-5 py-7 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between md:px-[60px]">
      <span className="font-bold text-gray-800">Nyay Mitra</span>
      <span>
        Legal information, not legal representation &middot;{' '}
        <Link to="/contact" onClick={() => window.scrollTo(0, 0)} className="hover:text-blue-700 hover:underline">
          Contact
        </Link>{' '}
        &middot; Privacy
      </span>
    </footer>
  );
}
