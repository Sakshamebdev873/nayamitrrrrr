import { Router } from 'express';
import {
  deleteSession,
  getHistory,
  sendMessage,
  startNewSession,
  switchSession,
} from '../controllers/chatController.js';
import { requireAuth, requireSelf } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

const router = Router();

// Every message is an AI request; this is far above normal chatting speed.
const messageLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 60,
  message: 'You are sending messages very quickly. Please wait a few minutes and try again.',
});

// Every chat route needs a logged-in user; routes with :id only serve that user.
router.post('/create/:id', requireAuth, requireSelf(), messageLimiter, sendMessage);
router.get('/history/:id', requireAuth, requireSelf(), getHistory);
router.get('/new/:id', requireAuth, requireSelf(), startNewSession);
router.post('/delete/:id', requireAuth, requireSelf(), deleteSession);
router.post('/change', requireAuth, switchSession);

export default router;
