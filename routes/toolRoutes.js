import { Router } from 'express';
import { generateDocument } from '../controllers/documentController.js';
import { getSurveyQuestions, submitSurvey } from '../controllers/surveyController.js';
import { analyzePdf, findNearbyCourts, suggestAlternativeResolution } from '../controllers/toolController.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { uploadPdf } from '../middleware/upload.js';

// Public tools: none of these read or store user data, so no login is needed.
const router = Router();

// Each AI request costs money and quota, and these routes need no login, so
// cap them per visitor. Generous enough for real use, not for a script.
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'You have made a lot of requests. Please wait a few minutes and try again.',
});
// The map lookup uses a free public service that asks clients not to flood it.
const mapLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 20,
  message: 'Too many searches. Please wait a few minutes and try again.',
});

router.post('/docs', aiLimiter, generateDocument);
// The limiter runs before the upload, so a blocked request never sends its file.
router.post('/analyze', aiLimiter, uploadPdf, analyzePdf);
router.get('/surveyQuestion', getSurveyQuestions);
router.post('/submitSurvey', aiLimiter, submitSurvey);
router.post('/dispute', aiLimiter, suggestAlternativeResolution);
router.post('/court', mapLimiter, findNearbyCourts);

export default router;
