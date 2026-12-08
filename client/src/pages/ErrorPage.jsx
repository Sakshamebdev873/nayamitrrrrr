import { Link, isRouteErrorResponse, useRouteError } from 'react-router';
import { motion } from 'framer-motion';
import { AlertTriangle, Compass } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

/**
 * Route error boundary. Previously every failure (including crashes and failed
 * loaders) was reported as "404 - Page Not Found".
 */
export default function ErrorPage({ notFound = false }) {
  const error = useRouteError();
  const is404 = notFound || (isRouteErrorResponse(error) && error.status === 404);

  if (error && !is404) console.error(error);

  const Icon = is404 ? Compass : AlertTriangle;
  const title = is404 ? 'Page not found' : 'Something went wrong';
  const message = is404
    ? "The page you're looking for doesn't exist or has been moved."
    : 'An unexpected error occurred while loading this page. Please try again.';

  return (
    <div className="flex min-h-[70vh] flex-1 items-center justify-center bg-gray-100 px-5 py-16">
      <motion.div
        className="flex max-w-md flex-col items-center gap-4 text-center"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
      >
        <span
          className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
            is404 ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-600'
          }`}
        >
          <Icon className="h-8 w-8" aria-hidden="true" />
        </span>
        {is404 && <span className="text-sm font-semibold tracking-[0.14em] text-blue-600 uppercase">Error 404</span>}
        <h1 className="m-0 text-3xl font-extrabold text-gray-800">{title}</h1>
        <p className="m-0 text-gray-600">{message}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            to={ROUTES.home}
            className="rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            Go to homepage
          </Link>
          {!is404 && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-white px-5 py-2.5 font-medium text-gray-800 shadow-sm transition-colors hover:bg-gray-50"
            >
              Reload page
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
