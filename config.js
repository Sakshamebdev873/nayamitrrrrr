import 'dotenv/config'; // load .env before anything reads process.env

const env = process.env;

// The fallbacks keep local development working, but set JWT_SECRET and
// COOKIE_SECRET in production: anyone who knows a secret can forge a login
// cookie for any user.
if (!env.JWT_SECRET || !env.COOKIE_SECRET) {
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
};

export default config;
