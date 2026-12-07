import { generateText } from '../lib/gemini.js';
import { HttpError } from '../lib/httpError.js';
import { buildSurveyPrompt, SURVEY_QUESTIONS } from '../prompts/survey.js';

/** Text after `label:` up to the next label in the model's reply, or undefined. */
const field = (text, label, nextLabel) => {
  const end = nextLabel ? `(?=\\n${nextLabel}:|$)` : '$';
  return text.match(new RegExp(`${label}:\\s*(.+?)${end}`, 's'))?.[1]?.trim();
};

const parsePercentage = (text) => {
  const value = Number(text.match(/Awareness Percentage:\s*(\d{1,3})%/)?.[1]);
  return Number.isInteger(value) && value >= 0 && value <= 100 ? value : null;
};

const suggestionFor = (percentage, nextStep) => {
  if (percentage === null) {
    return "We couldn't determine your risk level. Please contact the National Human Rights Commission at 14433 for direct assistance.";
  }
  if (percentage >= 70) return `Urgent attention needed (${percentage}% risk). ${nextStep || 'Contact legal aid immediately.'}`;
  if (percentage >= 40) return `Potential concerns (${percentage}% risk). ${nextStep || 'Consider consulting a legal professional.'}`;
  return `Low current risk (${percentage}%). ${nextStep || 'Stay informed about your rights.'}`;
};

/** Turns the model's labelled reply into the fields the Survey page shows. */
const parseAnalysis = (text) => {
  const percentage = parsePercentage(text);
  const nextStep = field(text, 'Next Step', 'Awareness Percentage');

  return {
    summary: field(text, 'Summary', 'Helpline') || 'No significant issues detected',
    helpline: field(text, 'Helpline', 'Next Step') || 'National Legal Services Authority: 15100',
    nextStep: nextStep || 'Review your rights on our website',
    awarenessPercentage: percentage ?? 'Unavailable',
    suggestion: suggestionFor(percentage, nextStep),
    reasoning: field(text, 'Reasoning', '#NyayaPrompt') || 'Insufficient data for detailed analysis',
    nyayaPrompt: field(text, '#NyayaPrompt') || 'Explain my fundamental rights under Indian Constitution',
    fullAnalysis: text,
  };
};

/** GET /surveyQuestion */
export const getSurveyQuestions = (req, res) => {
  res.status(200).json({ questions: SURVEY_QUESTIONS });
};

/** POST /submitSurvey */
export const submitSurvey = async (req, res) => {
  const { responses } = req.body ?? {};
  const count = SURVEY_QUESTIONS.length;
  if (!Array.isArray(responses) || responses.length !== count || !responses.every((r) => typeof r === 'string')) {
    throw new HttpError(400, `Please answer all ${count} survey questions.`);
  }

  const analysis = await generateText(buildSurveyPrompt(responses));
  res.status(200).json({ message: 'Survey analysis completed', ...parseAnalysis(analysis) });
};
