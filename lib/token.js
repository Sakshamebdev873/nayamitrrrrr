import { jwtVerify, SignJWT } from 'jose';
import config from '../config.js';

// HS256 tokens, compatible with ones issued earlier by jsonwebtoken.
// (jsonwebtoken itself no longer loads on Node 25+.)
const secret = new TextEncoder().encode(config.jwtSecret);
const ALGORITHM = 'HS256';

/** Signs a login token for the given user. */
export const signAuthToken = ({ userId, name }, expiresIn = '7d') =>
  new SignJWT({ userId: String(userId), name })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);

/** Returns the token's payload, or throws if it is invalid or expired. */
export const verifyAuthToken = async (token) => {
  const { payload } = await jwtVerify(token, secret, { algorithms: [ALGORITHM] });
  return payload;
};
