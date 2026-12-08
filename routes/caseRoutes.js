import { Router } from 'express';
import { createCaseGuide, deleteCase, getCaseHistory } from '../controllers/caseController.js';
import { requireAuth, requireSelf } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

const router = Router();

// Each case guide makes three AI requests.
const caseLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'You have created many case guides in a short time. Please wait a few minutes and try again.',
});

router.post('/caseHelper', requireAuth, caseLimiter, createCaseGuide);
router.get('/caseHistory/:id', requireAuth, requireSelf(), getCaseHistory);
router.delete('/deleteHistory/:userId/:caseId', requireAuth, requireSelf('userId'), deleteCase);

export default router;
