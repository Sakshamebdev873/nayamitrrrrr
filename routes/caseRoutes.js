import { Router } from 'express';
import { createCaseGuide, deleteCase, getCaseHistory } from '../controllers/caseController.js';
import { requireAuth, requireSelf } from '../middleware/auth.js';

const router = Router();

router.post('/caseHelper', requireAuth, createCaseGuide);
router.get('/caseHistory/:id', requireAuth, requireSelf(), getCaseHistory);
router.delete('/deleteHistory/:userId/:caseId', requireAuth, requireSelf('userId'), deleteCase);

export default router;
