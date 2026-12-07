import bcrypt from 'bcrypt';
import { HttpError } from '../lib/httpError.js';
import { signAuthToken } from '../lib/token.js';
import User from '../models/User.js';
import { clearAuthCookie, setAuthCookie } from '../utils/cookies.js';

const SALT_ROUNDS = 10;

export const register = async (req, res) => {
  const { firstName, lastName, email, password, confirmPassword, date, number } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string' || !password) {
    throw new HttpError(400, 'Email and password are required.');
  }
  if (password !== confirmPassword) {
    throw new HttpError(400, 'Passwords do not match.');
  }
  if (await User.exists({ email })) {
    throw new HttpError(400, 'Email already exists');
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password: await bcrypt.hash(password, SALT_ROUNDS),
    date,
    number,
  });

  res.status(201).json({ msg: 'User created successfully', userId: user._id });
};

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email }).select('+password');
  // Same message for an unknown email and a wrong password, so the response
  // does not reveal which emails are registered.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const token = await signAuthToken({ userId: user._id, name: user.firstName });
  setAuthCookie(res, token);
  res.status(200).json({ msg: 'User login successfully', userId: user._id });
};

export const logout = (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ msg: 'user logged out' });
};

/** Used by the client to find out who is logged in. Runs after requireAuth. */
export const getCurrentUser = (req, res) => {
  res.status(200).json({ isLoggedIn: true, user: { id: req.user.id } });
};
