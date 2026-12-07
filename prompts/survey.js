export const SURVEY_QUESTIONS = [
  'Do you know any two Fundamental Rights under the Indian Constitution?',
  'Have you faced discrimination by gender, caste, religion, or other? Briefly explain.',
  'Have you seen or experienced legal violations (e.g., domestic violence, harassment)? Describe.',
  'Do you know how to file an FIR? List the main steps.',
  'How familiar are you with BNS and BNSS? How do they protect citizens?',
];

export const buildSurveyPrompt = ([q1, q2, q3, q4, q5]) => `
User Legal Awareness Survey Responses:
1. Fundamental Rights awareness: ${q1}
2. Discrimination experience: ${q2}
3. Observed or experienced legal violations: ${q3}
4. Knowledge of filing an FIR: ${q4}
5. Familiarity with BNS and BNSS protections: ${q5}

Analysis Task:
1. First, identify any direct indicators of rights violations (especially in Q2 and Q3)
2. Assess the severity level of each concern (low/medium/high)
3. Consider the user's awareness level (Q1, Q4, Q5) as it affects their ability to address issues
4. Calculate a percentage likelihood of rights violation based on:
   - Number of concerning responses
   - Severity of each concern
   - User's ability to seek help (awareness factors)

Required Output Format:
"Summary: [1-sentence summary of concerns]
Helpline: [Relevant contact number]
Next Step: [Immediate action suggestion]
Awareness Percentage: XX%
Reasoning: [2-3 sentences explaining the percentage]
#NyayaPrompt: [Concise prompt for detailed guidance]"

Important Notes:
- The percentage must directly reflect the severity and quantity of issues in the responses
- Higher percentage for: active violations, discrimination cases, low awareness
- Lower percentage for: general awareness issues without active violations
- Be specific about how each response contributes to the percentage
`.trim();
