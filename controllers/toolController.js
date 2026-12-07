// pdf-parse's main entry runs a self-test (reading ./test/data/...) when it is
// imported from an ES module, so import the library file directly.
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { generateText } from '../lib/gemini.js';
import { HttpError } from '../lib/httpError.js';
import { buildDisputePrompt, buildPdfSummaryPrompt } from '../prompts/tools.js';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const SEARCH_RADIUS_METRES = 5000;
const PREVIEW_LENGTH = 1000;

const parseCoordinate = (value, limit, name) => {
  const number = Number(value);
  if (value === undefined || value === '' || !Number.isFinite(number) || Math.abs(number) > limit) {
    throw new HttpError(400, `A valid ${name} is required.`);
  }
  return number;
};

/** POST /court?lat=..&lng=..: courthouses and police stations within 5 km. */
export const findNearbyCourts = async (req, res) => {
  const lat = parseCoordinate(req.query.lat, 90, 'latitude');
  const lng = parseCoordinate(req.query.lng, 180, 'longitude');

  const around = `around:${SEARCH_RADIUS_METRES},${lat},${lng}`;
  const query = `[out:json];(node["amenity"="courthouse"](${around});node["amenity"="police"](${around}););out body;`;

  let data;
  try {
    const response = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
  } catch (error) {
    console.error('[overpass] request failed:', error.message);
    throw new HttpError(502, 'Failed to fetch judiciary locations.');
  }

  const results = (data.elements ?? []).map((place) => ({
    name: place.tags?.name || 'Unnamed',
    lat: place.lat,
    lng: place.lon,
    type: place.tags?.amenity,
  }));
  res.status(200).json({ results });
};

/** POST /dispute: suggests out-of-court options for a dispute. */
export const suggestAlternativeResolution = async (req, res) => {
  const { details } = req.body ?? {};
  if (typeof details !== 'string' || !details.trim()) {
    throw new HttpError(400, 'Please describe your case.');
  }

  const aiResponse = await generateText(buildDisputePrompt(details));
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
