# Nyay Mitra

**Nyay Mitra** ("friend of justice") is an AI legal-help website for Indian citizens. People describe a problem in their own words and language, by text or voice, and Nyay Mitra explains their rights, points to the right helplines and drafts the documents they need.

> Nyay Mitra gives general legal information, not legal advice or representation.

## Features

| Feature | What it does | Login |
| --- | --- | --- |
| **AI Legal Assistant** | Chat about any legal problem. Replies in the user's language (English, Hindi, Hinglish, ...), follows the new criminal laws (BNS, BNSS, BSA), and points to helplines and the right tool. Voice input, saved chat history. | Yes |
| **Case Helper** | Step-by-step guide for an ongoing case: procedure, supporting documents and next moves. Saved per user. | Yes |
| **Legal Drafts** | Generates an FIR or RTI application in English or Hindi, downloadable as PDF. | No |
| **Document Analyst** | Upload a PDF (notice, agreement, order) and get a plain-language summary with dates, deadlines and next steps. | No |
| **Settle Out of Court** | Explains Lok Adalat, mediation, arbitration and conciliation, then suggests which suit the user's dispute and the first steps. | No |
| **Nearby Help** | Finds courts and police stations near the user's location (OpenStreetMap), with distance, directions and phone numbers. | No |
| **Law Library / Constitution** | State laws and the Constitution of India, searchable. | No |
| **Cyber Safety** | Cyber laws, crime statistics, an awareness quiz and a threat simulator. | No |
| **Safety Hub** | Helplines for women, children and senior citizens. | No |
| **Rights Survey** | A short questionnaire that estimates whether the user's rights may be at risk. | No |

## Tech stack

- **API:** Node.js (22+), Express 5, MongoDB with Mongoose, Google Gemini (REST), JWT in signed httpOnly cookies
- **Client:** React 19, React Router 7 (data routers, lazy pages), Vite, Tailwind CSS 4, Framer Motion
- **Tests:** Node's built-in test runner (`node --test`)

## Getting started

```bash
# 1. Install the API and client dependencies
npm run setup-project

# 2. Configure the environment
cp .env.example .env    # then fill in MONGO_URL, GEMINI_API, JWT_SECRET, COOKIE_SECRET

# 3. Run the API and the client together
npm run dev
```

The client runs on Vite's dev server (http://localhost:5173) and proxies `/api` to the API on `PORT` from `.env`.

### Scripts

| Command | Runs |
| --- | --- |
| `npm run dev` | API (nodemon) and client together |
| `npm run server` / `npm run client` | Only one of them |
| `npm test` | API tests |
| `npm start` | API in production mode |
| `npm --prefix client run build` | Production build of the client into `client/dist` |
| `npm --prefix client run lint` | ESLint on the client |

## Project structure

```
app.js, server.js, config.js   Express app, startup and environment
routes/                        URL -> controller, plus auth and rate-limit middleware per route
controllers/                   Request handlers
prompts/                       Every prompt sent to the AI, in one place
lib/                           Gemini client, JWT helpers, map lookup, small utilities
middleware/                    Auth, rate limiting, uploads, error handling
models/                        Mongoose models (User with chat sessions, UserCaseForm)
test/                          API tests
client/src/
  pages/                       One file per route (lazy-loaded)
  components/                  Layout, chat, cyber and shared UI components
  data/                        Static content (laws, helplines, quiz questions, ...)
  constants/routes.js          Every client URL
```

## API

All routes are under `/api/v1`. Errors are JSON: `{ success: false, msg }`.

| Method & path | Purpose | Auth |
| --- | --- | --- |
| `POST /register`, `POST /login`, `POST /logout`, `GET /check` | Accounts and session | — |
| `POST /create/:id` | Send a chat message | Yes |
| `GET /history/:id`, `GET /new/:id`, `POST /change`, `POST /delete/:id` | Chat sessions | Yes |
| `POST /caseHelper`, `GET /caseHistory/:id`, `DELETE /deleteHistory/:userId/:caseId` | Case Helper | Yes |
| `POST /docs` | FIR / RTI draft | — |
| `POST /analyze` | PDF summary (multipart field `pdf`, max 10 MB) | — |
| `POST /dispute` | Out-of-court options: `{ details, category?, language? }` | — |
| `POST /court` | Nearby courts and police: `{ lat, lng, radiusKm? }` (1–25 km) | — |
| `GET /surveyQuestion`, `POST /submitSurvey` | Rights survey | — |

Every route that calls the AI is rate limited per IP, so the public tools cannot be used to run up the Gemini bill.

## Security notes

- Passwords are hashed with bcrypt; login cookies are signed, httpOnly and SameSite=Lax.
- Routes with a user id in the URL only serve the logged-in user's own data.
- AI output is rendered as Markdown without raw HTML, so a model reply cannot inject scripts.
- Set `JWT_SECRET` and `COOKIE_SECRET` in production; the server refuses to start without them.

## Data sources

Nearby places come from [OpenStreetMap](https://www.openstreetmap.org/copyright) via the public Overpass API (© OpenStreetMap contributors, ODbL). AI responses come from Google Gemini.
