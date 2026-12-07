import { Router } from 'express';
import { getCurrentUser, login, logout, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many attempts. Please wait a few minutes and try again.',
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
// POST, not GET: a GET logout can be triggered by any link or <img> on another site.
router.post('/logout', logout);
router.get('/check', requireAuth, getCurrentUser);

export default router;
