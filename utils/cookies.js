import config from '../config.js';

const ONE_DAY = 24 * 60 * 60 * 1000;

export const AUTH_COOKIE = 'login';
export const CHAT_SESSION_COOKIE = 'sessionId';

// One set of options for every cookie, so setting and clearing always match.
const baseOptions = {
  httpOnly: true,
  signed: true,
  secure: config.secureCookies,
  sameSite: 'lax',
  path: '/',
};

export const setAuthCookie = (res, token) =>
  res.cookie(AUTH_COOKIE, token, { ...baseOptions, maxAge: 7 * ONE_DAY });

export const clearAuthCookie = (res) => res.clearCookie(AUTH_COOKIE, baseOptions);

export const setChatSessionCookie = (res, sessionId) =>
  res.cookie(CHAT_SESSION_COOKIE, sessionId, { ...baseOptions, maxAge: ONE_DAY });

/** The id of the chat the user is in, or null. Unsigned cookies are ignored. */
export const getChatSessionId = (req) => req.signedCookies?.[CHAT_SESSION_COOKIE] || null;
