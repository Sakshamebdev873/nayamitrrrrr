import { randomUUID } from 'node:crypto';
import { generateText } from '../lib/gemini.js';
import { HttpError } from '../lib/httpError.js';
import User from '../models/User.js';
import { buildChatPrompt, buildTitlePrompt } from '../prompts/chat.js';
import { getChatSessionId, setChatSessionCookie } from '../utils/cookies.js';

// How many recent messages are sent to the model, besides the opening one.
const HISTORY_WINDOW = 8;
const DEFAULT_TITLE = 'Untitled Chat';

/** The opening message plus the latest ones: enough context without sending the whole chat. */
const recentMessages = (messages = []) =>
  messages.length > HISTORY_WINDOW + 1 ? [messages[0], ...messages.slice(-HISTORY_WINDOW)] : messages;

const toTranscript = (messages) =>
  messages.map((m) => (m.role === 'user' ? `User: ${m.prompt}` : `Assistant: ${m.response}`)).join('\n');

const requireSessionId = (body) => {
  const sessionId = body?.sessionId;
  if (typeof sessionId !== 'string' || !sessionId) throw new HttpError(400, 'Session ID is required');
  return sessionId;
};

/** POST /create/:id: sends a message in the current chat, starting a new chat if needed. */
export const sendMessage = async (req, res) => {
  const userId = req.user.id;
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!prompt) throw new HttpError(400, 'Please type a message.');

  let sessionId = getChatSessionId(req);
  if (!sessionId) {
    sessionId = randomUUID();
    setChatSessionCookie(res, sessionId);
  }

  // Load only the session being continued, not the user's whole chat history.
  const user = await User.findById(userId, { chatSession: { $elemMatch: { sessionId } } });
  if (!user) throw new HttpError(404, 'User not found');
  const session = user.chatSession[0];

  // A new chat also needs a title; ask for both at once. A failed title is not
  // worth failing the message for.
  const [reply, title] = await Promise.all([
    generateText(buildChatPrompt(toTranscript(recentMessages(session?.messages)), prompt)),
    session ? null : generateText(buildTitlePrompt(prompt)).catch(() => DEFAULT_TITLE),
  ]);

  const now = new Date();
  const messages = [
    { role: 'user', prompt, timestamp: now },
    { role: 'assistant', response: reply, timestamp: now },
  ];

  if (session) {
    await User.updateOne(
      { _id: userId, 'chatSession.sessionId': sessionId },
      { $push: { 'chatSession.$.messages': { $each: messages } } },
    );
  } else {
    await User.updateOne({ _id: userId }, { $push: { chatSession: { sessionId, title, messages } } });
  }

  res.status(200).json({ msg: reply, sessionId });
};

/** GET /history/:id: the current chat plus all earlier ones, newest first. */
export const getHistory = async (req, res) => {
  const user = await User.findById(req.user.id, 'chatSession').lean();
  if (!user) throw new HttpError(404, 'User not found');

  const sessionId = getChatSessionId(req);
  const sessions = user.chatSession ?? [];
  const currentSession = sessions.find((s) => s.sessionId === sessionId) ?? null;
  const otherSessions = sessions
    .filter((s) => s !== currentSession)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.status(200).json({ success: true, currentSession, otherSessions });
};

/** POST /change: continue an earlier chat. */
export const switchSession = async (req, res) => {
  const sessionId = requireSessionId(req.body);

  const owned = await User.exists({ _id: req.user.id, 'chatSession.sessionId': sessionId });
  if (!owned) throw new HttpError(404, 'Chat not found');

  setChatSessionCookie(res, sessionId);
  res.status(200).json({ msg: 'Session updated', sessionId });
};

/** GET /new/:id: start a fresh chat. It is saved once the first message is sent. */
export const startNewSession = (req, res) => {
  const sessionId = randomUUID();
  setChatSessionCookie(res, sessionId);
  res.status(200).json({ msg: 'New session ID created', sessionId });
};

/** POST /delete/:id: delete one chat. */
export const deleteSession = async (req, res) => {
  const sessionId = requireSessionId(req.body);

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $pull: { chatSession: { sessionId } } },
    { new: true, projection: 'chatSession' },
  ).lean();
  if (!user) throw new HttpError(404, 'User not found');

  res.status(200).json({
    success: true,
    message: 'Session deleted successfully',
    remainingSessions: user.chatSession,
  });
};
