/**
 * Every client-side URL in one place. Link to pages through these instead of
 * hard-coding strings, so a path only ever has to change here.
 *
 * Routes scoped to a user take the user's id and return the full path; the
 * router calls them with ':userId' to build the matching route pattern.
 */
export const ROUTES = {
  home: '/',
  tools: '/#tools',
  stateLaws: '/state-laws',
  constitution: '/constitution',
  cyberSafety: '/cyber-safety',
  contact: '/contact',
  documentSimplifier: '/document-simplifier',
  legalDrafts: '/legal-drafts',
  caseAnalytics: '/case-analytics',
  survey: '/survey',
  safetyHub: '/safety-hub',
  nearbyHelp: '/nearby-help',
  settleOutOfCourt: '/settle-out-of-court',
  legalDeadlines: '/legal-deadlines',
  freeLegalAid: '/free-legal-aid',
  oldNewLaws: '/old-and-new-laws',
  login: '/login',
  signup: '/signup',
  chat: (userId) => `/chat/${userId}`,
  chatHistory: (userId) => `/chat-history/${userId}`,
  caseHelper: (userId) => `/case-helper/${userId}`,
  caseHistory: (userId) => `/case-history/${userId}`,
};

/** Route pattern for a user-scoped route, e.g. routePattern(ROUTES.chat) -> '/chat/:userId'. */
export const routePattern = (buildPath) => buildPath(':userId');

/**
 * Paths used before the routes were renamed, mapped to their new location so
 * old bookmarks and shared links keep working.
 */
export const LEGACY_REDIRECTS = [
  { from: '/lawforstate', to: () => ROUTES.stateLaws },
  { from: '/root', to: () => ROUTES.constitution },
  { from: '/cybersection', to: () => ROUTES.cyberSafety },
  { from: '/analyst', to: () => ROUTES.documentSimplifier },
  { from: '/legalAssistance', to: () => ROUTES.legalDrafts },
  { from: '/dashboard', to: () => ROUTES.caseAnalytics },
  { from: '/safetyhub', to: () => ROUTES.safetyHub },
  { from: '/history/:userId', to: ({ userId }) => ROUTES.chatHistory(userId) },
  { from: '/caseHelper/:userId', to: ({ userId }) => ROUTES.caseHelper(userId) },
  { from: '/caseHistory/:userId', to: ({ userId }) => ROUTES.caseHistory(userId) },
];
