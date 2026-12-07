import mongoose from 'mongoose';
import { HttpError } from '../lib/httpError.js';
import { verifyAuthToken } from '../lib/token.js';
import { AUTH_COOKIE } from '../utils/cookies.js';

/** Rejects the request unless it carries a valid login cookie; sets req.user = { id, name }. */
export const requireAuth = async (req, res, next) => {
  const token = req.signedCookies?.[AUTH_COOKIE];
  if (!token) throw new HttpError(401, 'Please log in to continue.');

  let payload;
  try {
    payload = await verifyAuthToken(token);
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }

  req.user = { id: String(payload.userId), name: payload.name };
  next();
};

/**
 * For routes with a user id in the URL: only the logged-in user may access
 * their own data. Use after requireAuth.
 */
export const requireSelf =
  (param = 'id') =>
  (req, res, next) => {
    const userId = req.params[param];
    if (!mongoose.isValidObjectId(userId)) throw new HttpError(400, 'Invalid user ID');
    if (userId !== req.user.id) throw new HttpError(403, 'You can only access your own data.');
    next();
  };
