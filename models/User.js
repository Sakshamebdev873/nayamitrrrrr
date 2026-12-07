import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  prompt: String, // set on user messages
  response: String, // set on assistant messages
  tokensUsed: Number,
  timestamp: { type: Date, default: Date.now },
});

const chatSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true },
    title: { type: String, default: 'Untitled Chat' },
    messages: [messageSchema],
  },
  { timestamps: true },
);

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    // Excluded from queries by default; login asks for it with .select('+password').
    password: { type: String, required: true, select: false },
    number: { type: Number, required: true },
    date: { type: String, required: true },
    chatSession: [chatSessionSchema],
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
