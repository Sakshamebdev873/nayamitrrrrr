import mongoose from 'mongoose';

export const CASE_STAGES = [
  'new_case',
  'pre_filing',
  'filed',
  'discovery',
  'trial_scheduled',
  'judgment_issued',
  'appeal_started',
  'appeal_pending',
  'appeal_decided',
];

export const USER_ROLES = ['self_represented', 'lawyer_assisted'];

const userCaseFormSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    // Case details entered by the user
    caseType: { type: String, required: true },
    caseStage: { type: String, enum: CASE_STAGES },
    jurisdiction: String,
    courtType: String,
    userRole: { type: String, enum: USER_ROLES },
    caseFacts: { type: String, required: true },

    // AI-generated guide
    procedure: String, // step-by-step procedure roadmap
    assistingDocuments: String, // documents/arguments from similar cases
    nextMoves: String, // recommended next steps
  },
  { timestamps: true },
);

export default mongoose.model('UserCaseForm', userCaseFormSchema);
