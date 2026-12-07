export const buildDisputePrompt = (details) => `
You are a legal advisor AI helping users understand whether their "Divorce Property" dispute can be resolved outside of court in India.

Please analyze the following case:
"${details}"

Respond with:
1. A brief analysis of the case in plain language.
2. Whether the user's legal or constitutional rights are being violated.
3. Recommendations for out-of-court resolution methods (e.g., mediation, arbitration, Lok Adalat).
4. Include **real and trustworthy Indian platforms or services** where users can access certified mediators. Provide actual links. Examples include:

- NALSA (National Legal Services Authority): https://nalsa.gov.in
- eCourts Services for Lok Adalats and Mediation: https://ecourts.gov.in
- SAMADHAN Mediation (Delhi High Court): http://www.samadhan.delhihighcourt.nic.in
- LegalKart (private legal help): https://www.legalkart.com
- LawRato (legal consultation): https://lawrato.com
- Presolv360 (online dispute resolution): https://presolv360.com

Make your response easy to understand and useful for a non-lawyer citizen.
If needed, suggest next steps or helplines too.
`.trim();

export const buildPdfSummaryPrompt = (documentText) => `Summarize this legal document:\n\n${documentText}`;
