import { Router } from 'express';
import authRoutes from './authRoutes.js';
import caseRoutes from './caseRoutes.js';
import chatRoutes from './chatRoutes.js';
import toolRoutes from './toolRoutes.js';

/** Every API route, mounted by app.js under /api/v1. */
const router = Router();

router.use(authRoutes);
router.use(chatRoutes);
router.use(caseRoutes);
router.use(toolRoutes);

export default router;
