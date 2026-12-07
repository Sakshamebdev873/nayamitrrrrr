import bcrypt from 'bcrypt';
import { HttpError } from '../lib/httpError.js';
import { signAuthToken } from '../lib/token.js';
import User from '../models/User.js';
import { clearAuthCookie, setAuthCookie } from '../utils/cookies.js';

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;
// bcrypt only reads the first 72 bytes; longer passwords would be silently truncated.
const MAX_PASSWORD_LENGTH = 72;
const MIN_AGE_YEARS = 13;

const asString = (value) => (typeof value === 'string' ? value.trim() : '');
const normalizeEmail = (value) => asString(value).toLowerCase();

/** Throws a 400 unless `date` is a real YYYY-MM-DD date for someone at least MIN_AGE_YEARS old. */
function checkDateOfBirth(date) {
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : null;
  if (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new HttpError(400, 'Please enter a valid date of birth.');
  }
  const latestAllowed = new Date();
  latestAllowed.setUTCFullYear(latestAllowed.getUTCFullYear() - MIN_AGE_YEARS);
  if (parsed > latestAllowed || parsed.getUTCFullYear() < 1900) {
    throw new HttpError(400, `You must be at least ${MIN_AGE_YEARS} years old to create an account.`);
  }
}

/** Logs the user in by setting the auth cookie. */
async function startSession(res, user) {
  const token = await signAuthToken({ userId: user._id, name: user.firstName });
  setAuthCookie(res, token);
}

/** POST /register: creates an account and logs the new user in. */
export const register = async (req, res) => {
  const body = req.body ?? {};
  const email = normalizeEmail(body.email);
  const { password, confirmPassword } = body;
  const date = asString(body.date);

  if (!email || typeof password !== 'string' || !password) {
    throw new HttpError(400, 'Email and password are required.');
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new HttpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_LENGTH) {
    throw new HttpError(400, `Password must be at most ${MAX_PASSWORD_LENGTH} characters.`);
  }
  if (password !== confirmPassword) {
    throw new HttpError(400, 'Passwords do not match.');
  }
  checkDateOfBirth(date);

  const user = new User({
    firstName: asString(body.firstName),
    lastName: asString(body.lastName),
    email,
    number: asString(String(body.number ?? '')),
    date,
    password: 'pending', // replaced below, once the other fields have passed validation
  });
  // Validate before hashing, so bad input does not cost a bcrypt round.
  await user.validate();

  if (await User.exists({ email })) {
    throw new HttpError(409, 'An account with this email already exists. Try logging in.');
  }

  user.password = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    await user.save();
  } catch (error) {
    // Two sign-ups with the same email at once: the unique index catches the second.
    if (error?.code === 11000) {
      throw new HttpError(409, 'An account with this email already exists. Try logging in.');
    }
    throw error;
  }

  await startSession(res, user);
  res.status(201).json({ msg: 'Account created', userId: user._id });
};

/** POST /login */
export const login = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;
  if (!email || typeof password !== 'string' || !password) {
    throw new HttpError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email }).select('+password');
  // Same message for an unknown email and a wrong password, so the response
  // does not reveal which emails are registered.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Incorrect email or password.');
  }

  await startSession(res, user);
  res.status(200).json({ msg: 'Logged in', userId: user._id });
};

/** POST /logout */
export const logout = (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ msg: 'Logged out' });
};

/** Used by the client to find out who is logged in. Runs after requireAuth. */
export const getCurrentUser = (req, res) => {
  res.status(200).json({ isLoggedIn: true, user: { id: req.user.id, name: req.user.name } });
};
