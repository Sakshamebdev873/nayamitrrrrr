import mongoose from 'mongoose';
import { generateText } from '../lib/gemini.js';
import { HttpError } from '../lib/httpError.js';
import UserCaseForm from '../models/UserCaseForm.js';
import { buildCasePrompts } from '../prompts/caseHelper.js';

/** POST /caseHelper: builds an AI guide for the user's case and saves it. */
export const createCaseGuide = async (req, res) => {
  const { caseType, caseStage, caseFacts, jurisdiction, courtType, userRole } = req.body ?? {};
  const caseForm = new UserCaseForm({
    userId: req.user.id,
    caseType,
    caseStage,
    caseFacts,
    jurisdiction,
    courtType,
    userRole,
  });

  // Reject bad input before spending three AI calls on it.
  await caseForm.validate();

  const prompts = buildCasePrompts(caseForm);
  const [procedure, assistingDocuments, nextMoves] = await Promise.all([
    generateText(prompts.procedure),
    generateText(prompts.assistingDocuments),
    generateText(prompts.nextMoves),
  ]);

  Object.assign(caseForm, { procedure, assistingDocuments, nextMoves });
  await caseForm.save();

  res.status(201).json({
    msg: 'Case created successfully',
    caseId: caseForm._id,
    procedure,
    assistingDocuments,
    nextMoves,
  });
};

/** GET /caseHistory/:id: the user's saved case guides, newest first. */
export const getCaseHistory = async (req, res) => {
  const cases = await UserCaseForm.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
  res.status(200).json({ msg: 'Case history fetched successfully', count: cases.length, cases });
};

/** DELETE /deleteHistory/:userId/:caseId */
export const deleteCase = async (req, res) => {
  const { caseId } = req.params;
  if (!mongoose.isValidObjectId(caseId)) throw new HttpError(400, 'Invalid case ID');

  // Matching on userId too means users can only delete their own cases.
  const deleted = await UserCaseForm.findOneAndDelete({ _id: caseId, userId: req.user.id });
  if (!deleted) throw new HttpError(404, 'Case not found');

  res.status(200).json({
    success: true,
    message: 'Case deleted successfully',
    data: { deletedCase: { id: caseId, caseType: deleted.caseType, createdAt: deleted.createdAt } },
  });
};
