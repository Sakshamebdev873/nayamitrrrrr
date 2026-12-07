import { Router } from 'express';
import { generateDocument } from '../controllers/documentController.js';
import { getSurveyQuestions, submitSurvey } from '../controllers/surveyController.js';
import { analyzePdf, findNearbyCourts, suggestAlternativeResolution } from '../controllers/toolController.js';
import { uploadPdf } from '../middleware/upload.js';

// Public tools: none of these read or store user data, so no login is needed.
const router = Router();

router.post('/docs', generateDocument);
router.post('/analyze', uploadPdf, analyzePdf);
router.get('/surveyQuestion', getSurveyQuestions);
router.post('/submitSurvey', submitSurvey);
router.post('/dispute', suggestAlternativeResolution);
router.post('/court', findNearbyCourts);

export default router;
