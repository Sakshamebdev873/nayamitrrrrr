import { createBrowserRouter, redirect } from 'react-router';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { Loader } from './components/ui/Loader.jsx';
import HomePage from './pages/HomePage.jsx';
import ErrorPage from './pages/ErrorPage.jsx';
import { LEGACY_REDIRECTS, ROUTES, routePattern } from './constants/routes.js';

/**
 * Lazily load a page module. Each page ships as its own chunk, so the landing
 * page doesn't download chart.js, jsPDF, recharts, etc. up front.
 * The module's default export becomes the route Component, and any `loader` /
 * `action` exports are wired up automatically.
 */
const lazyPage = (importPage) => async () => {
  const { default: Component, loader, action } = await importPage();
  return { Component, ...(loader && { loader }), ...(action && { action }) };
};

const legacyRedirectRoutes = LEGACY_REDIRECTS.map(({ from, to }) => ({
  path: from,
  loader: ({ params }) => redirect(to(params)),
  Component: () => null, // never renders: the loader always redirects
}));

// Created once at module scope: building it inside a component would recreate
// the whole router (and drop its state) on every render.
export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <Loader fullScreen />,
    children: [
      { index: true, element: <HomePage /> },
      { path: ROUTES.stateLaws, lazy: lazyPage(() => import('./pages/StateLawsPage.jsx')) },
      { path: ROUTES.constitution, lazy: lazyPage(() => import('./pages/ConstitutionPage.jsx')) },
      { path: ROUTES.cyberSafety, lazy: lazyPage(() => import('./pages/CyberSafetyPage.jsx')) },
      { path: ROUTES.contact, lazy: lazyPage(() => import('./pages/ContactPage.jsx')) },
      { path: ROUTES.documentSimplifier, lazy: lazyPage(() => import('./pages/DocumentSimplifierPage.jsx')) },
      { path: ROUTES.legalDrafts, lazy: lazyPage(() => import('./pages/LegalDraftsPage.jsx')) },
      { path: ROUTES.caseAnalytics, lazy: lazyPage(() => import('./pages/CaseAnalyticsPage.jsx')) },
      { path: ROUTES.survey, lazy: lazyPage(() => import('./pages/SurveyPage.jsx')) },
      { path: ROUTES.safetyHub, lazy: lazyPage(() => import('./pages/SafetyHubPage.jsx')) },
      { path: ROUTES.nearbyHelp, lazy: lazyPage(() => import('./pages/NearbyHelpPage.jsx')) },
      { path: ROUTES.settleOutOfCourt, lazy: lazyPage(() => import('./pages/SettleOutOfCourtPage.jsx')) },
      { path: ROUTES.legalDeadlines, lazy: lazyPage(() => import('./pages/LegalDeadlinesPage.jsx')) },
      { path: ROUTES.freeLegalAid, lazy: lazyPage(() => import('./pages/FreeLegalAidPage.jsx')) },
      { path: ROUTES.oldNewLaws, lazy: lazyPage(() => import('./pages/OldNewLawsPage.jsx')) },
      { path: ROUTES.login, lazy: lazyPage(() => import('./pages/LoginPage.jsx')) },
      { path: ROUTES.signup, lazy: lazyPage(() => import('./pages/SignupPage.jsx')) },
      { path: routePattern(ROUTES.chatHistory), lazy: lazyPage(() => import('./pages/ChatHistoryPage.jsx')) },
      { path: routePattern(ROUTES.caseHistory), lazy: lazyPage(() => import('./pages/CaseHistoryPage.jsx')) },
      { path: routePattern(ROUTES.caseHelper), lazy: lazyPage(() => import('./pages/CaseHelperPage.jsx')) },
      ...legacyRedirectRoutes,
      { path: '*', element: <ErrorPage notFound /> },
    ],
  },
  {
    // Full-screen chat: rendered outside AppLayout (it has its own sidebar).
    path: routePattern(ROUTES.chat),
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <Loader fullScreen />,
    lazy: lazyPage(() => import('./pages/ChatPage.jsx')),
  },
]);
