import config from '../config.js';
import { HttpError } from './httpError.js';

// Gemini's REST API, called directly. The @google/genai SDK depends on
// google-auth-library, which no longer loads on Node 25+.
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TIMEOUT_MS = 60_000;

async function requestCompletion(prompt, model) {
  const response = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiApiKey ?? '' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${data.error?.message ?? response.statusText}`);
  }

  const parts = data.candidates?.[0]?.content?.parts ?? [];
  return parts.map((part) => part.text ?? '').join('').trim();
}

/**
 * Sends one prompt to Gemini and returns the trimmed text reply.
 * Any failure (network, quota, blocked or empty reply) becomes a 502 so
 * callers don't leak provider error details to the client.
 */
export async function generateText(prompt, { model = config.geminiModel } = {}) {
  try {
    const text = await requestCompletion(prompt, model);
    if (!text) throw new Error('empty response');
    return text;
  } catch (error) {
    console.error(`[gemini] ${model} request failed:`, error.message);
    throw new HttpError(502, 'The AI service could not respond right now. Please try again.');
  }
}
