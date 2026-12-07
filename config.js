import 'dotenv/config'; // load .env before anything reads process.env

const env = process.env;

// The fallbacks keep local development working, but set JWT_SECRET and
// COOKIE_SECRET in production: anyone who knows a secret can forge a login
// cookie for any user.
if (!env.JWT_SECRET || !env.COOKIE_SECRET) {
  if (env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET and COOKIE_SECRET must be set in production.');
  }
  console.warn('[config] JWT_SECRET / COOKIE_SECRET not set in .env; using insecure development defaults.');
}

const config = {
  port: Number(env.PORT) || 5200,
  mongoUrl: env.MONGO_URL,
  jwtSecret: env.JWT_SECRET || 'secret',
  cookieSecret: env.COOKIE_SECRET || 'secret',
  geminiApiKey: env.GEMINI_API,
  geminiModel: env.GEMINI_MODEL || 'gemini-2.5-flash',
  isDevelopment: env.NODE_ENV === 'development',
  // Cookies are Secure everywhere except an explicit development environment.
  // (Browsers accept Secure cookies on http://localhost anyway.)
  secureCookies: env.NODE_ENV !== 'development',
  // Behind a reverse proxy (Render, Nginx, ...) set TRUST_PROXY=1 so req.ip is
  // the visitor's address, not the proxy's; the login rate limit depends on it.
  trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) || env.TRUST_PROXY : false,
};

export default config;
