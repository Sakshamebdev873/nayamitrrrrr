import { generateText } from '../lib/gemini.js';
import { HttpError } from '../lib/httpError.js';
import { buildFirPrompt, buildRtiPrompt } from '../prompts/documents.js';

const DOCUMENT_TYPES = {
  FIR: {
    buildPrompt: buildFirPrompt,
    requiredFields: ['description', 'policeStation', 'name', 'address', 'incidentDate', 'incidentPlace', 'natureOfOffense'],
  },
  RTI: {
    buildPrompt: buildRtiPrompt,
    requiredFields: [],
  },
};

/** POST /docs: drafts an FIR or RTI application from the form fields. */
export const generateDocument = async (req, res) => {
  const fields = req.body ?? {};
  const { type, language } = fields;

  if (!type || !language) {
    throw new HttpError(400, "Both 'type' and 'language' are required.");
  }
  const documentType = DOCUMENT_TYPES[type];
  if (!documentType) {
    throw new HttpError(400, `Document type must be one of: ${Object.keys(DOCUMENT_TYPES).join(', ')}.`);
  }
  const missing = documentType.requiredFields.filter((name) => !fields[name]);
  if (missing.length) {
    throw new HttpError(400, `Missing required ${type} fields: ${missing.join(', ')}`);
  }

  const draft = await generateText(documentType.buildPrompt(fields));
  res.status(200).json({ message: `${type} draft generated successfully.`, draft });
};
