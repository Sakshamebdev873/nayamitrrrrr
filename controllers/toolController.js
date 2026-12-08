// pdf-parse's main entry runs a self-test (reading ./test/data/...) when it is
// imported from an ES module, so import the library file directly.
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { generateText } from '../lib/gemini.js';
import { HttpError } from '../lib/httpError.js';
import { buildOverpassQuery, toPlaces } from '../lib/nearbyPlaces.js';
import { createTtlCache } from '../lib/ttlCache.js';
import { buildDisputePrompt, buildPdfSummaryPrompt, DISPUTE_CATEGORIES, REPLY_LANGUAGES } from '../prompts/tools.js';

// Public Overpass servers, tried in order. Any of them can be at capacity or
// down at a given moment (they then answer with an error page), so keep several.
const OVERPASS_URLS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
// Overpass rejects requests without an identifying User-Agent (HTTP 406).
const OVERPASS_USER_AGENT = 'NyayMitra/1.0 (legal information web app)';
const DEFAULT_RADIUS_KM = 5;
const MAX_RADIUS_KM = 25;
const MAX_DISPUTE_LENGTH = 4000;
const PREVIEW_LENGTH = 1000;

const parseCoordinate = (value, limit, name) => {
  const number = Number(value);
  if (value === undefined || value === null || value === '' || !Number.isFinite(number) || Math.abs(number) > limit) {
    throw new HttpError(400, `A valid ${name} is required.`);
  }
  return number;
};

const parseRadius = (value) => {
  if (value === undefined || value === null || value === '') return DEFAULT_RADIUS_KM;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 1 || number > MAX_RADIUS_KM) {
    throw new HttpError(400, `Search radius must be between 1 and ${MAX_RADIUS_KM} km.`);
  }
  return number;
};

const placesCache = createTtlCache({ ttlMs: 10 * 60 * 1000, maxEntries: 200 });

/** Runs an Overpass query, falling back to the next server when one fails or is busy. */
async function queryOverpass(query) {
  for (const url of OVERPASS_URLS) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': OVERPASS_USER_AGENT },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`[overpass] ${new URL(url).host} failed:`, error.message);
    }
  }
  throw new HttpError(502, 'The map service is busy right now. Please try again in a minute.');
}

/**
 * POST /court: courthouses and police stations near a point, nearest first.
 * Takes { lat, lng, radiusKm? } in the JSON body (or, for older clients, the query string).
 */
export const findNearbyCourts = async (req, res) => {
  const input = { ...req.query, ...req.body };
  const origin = {
    lat: parseCoordinate(input.lat, 90, 'latitude'),
    lng: parseCoordinate(input.lng, 180, 'longitude'),
  };
  const radiusKm = parseRadius(input.radiusKm);

  // Courts and police stations rarely move: reuse a search of the same spot
  // (rounded to about 100 m) for a while instead of asking Overpass again.
  const cacheKey = `${origin.lat.toFixed(3)},${origin.lng.toFixed(3)},${radiusKm}`;
  let elements = placesCache.get(cacheKey);
  if (!elements) {
    elements = (await queryOverpass(buildOverpassQuery({ ...origin, radiusKm }))).elements ?? [];
    placesCache.set(cacheKey, elements);
  }
  res.status(200).json({ radiusKm, results: toPlaces(elements, origin) });
};

/** POST /dispute: suggests out-of-court options (mediation, Lok Adalat, ...) for a dispute. */
export const suggestAlternativeResolution = async (req, res) => {
  const { details, category, language } = req.body ?? {};
  const text = typeof details === 'string' ? details.trim() : '';
  if (!text) throw new HttpError(400, 'Please describe your dispute.');
  if (text.length > MAX_DISPUTE_LENGTH) {
    throw new HttpError(400, `Please keep the description under ${MAX_DISPUTE_LENGTH} characters.`);
  }

  const aiResponse = await generateText(
    buildDisputePrompt({
      details: text,
      category: DISPUTE_CATEGORIES.includes(category) ? category : 'Other',
      language: REPLY_LANGUAGES.includes(language) ? language : 'English',
    }),
  );
  res.status(200).json({ message: 'Alternative resolution suggestion generated successfully.', aiResponse });
};

/** POST /analyze (multipart, field "pdf"): summarises an uploaded legal document. */
export const analyzePdf = async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Please upload a PDF file.');

  let text;
  try {
    ({ text } = await pdfParse(req.file.buffer));
  } catch {
    throw new HttpError(400, 'This PDF could not be read. It may be damaged or password-protected.');
  }
  if (!text?.trim()) {
    throw new HttpError(422, 'No text found in this PDF. Scanned documents are not supported yet.');
  }

  const summary = await generateText(buildPdfSummaryPrompt(text));
  res.status(200).json({ summary, originalText: text.slice(0, PREVIEW_LENGTH) });
};
