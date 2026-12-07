/**
 * The three prompts behind a case guide. The client does not send courtType,
 * so the court is only mentioned when it is known (it used to read "undefined court").
 */
export const buildCasePrompts = ({ caseType, courtType, jurisdiction, userRole, caseFacts }) => {
  const court = courtType ? ` in "${courtType}" court` : '';

  return {
    procedure: `
You are a legal assistant. Based on Indian legal procedures for a "${caseType}" case${court} under the "${jurisdiction}" jurisdiction, provide a step-by-step legal roadmap.

User Role: ${userRole}
Respond in clear bullet points. Each bullet point must be only 1–2 lines and focused on practical steps. Keep it concise and action-oriented.

Facts: "${caseFacts}"
`.trim(),

    assistingDocuments: `
You are a legal research assistant. For a "${caseType}" case${court} under "${jurisdiction}" jurisdiction, analyze the following facts:

User Role: ${userRole}
"${caseFacts}"

List key supporting documents or arguments used in similar successful cases. Keep each bullet point under 2 lines. Use plain legal English and avoid long explanations.
`.trim(),

    nextMoves: `
You are an AI legal planner. Based on this case: "${caseType}"${court}, jurisdiction: "${jurisdiction}", facts: "${caseFacts}", and user role: "${userRole}", list the user's next 3–5 recommended steps.

Each bullet should be short (max 2 lines), practical, and follow Indian legal procedure. Start directly with the action.
`.trim(),
  };
};
