import { Router } from 'express';
import {
  deleteSession,
  getHistory,
  sendMessage,
  startNewSession,
  switchSession,
} from '../controllers/chatController.js';
import { requireAuth, requireSelf } from '../middleware/auth.js';

const router = Router();

// Every chat route needs a logged-in user; routes with :id only serve that user.
router.post('/create/:id', requireAuth, requireSelf(), sendMessage);
router.get('/history/:id', requireAuth, requireSelf(), getHistory);
router.get('/new/:id', requireAuth, requireSelf(), startNewSession);
router.post('/delete/:id', requireAuth, requireSelf(), deleteSession);
router.post('/change', requireAuth, switchSession);

export default router;
