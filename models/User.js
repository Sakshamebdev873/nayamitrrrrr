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

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_PATTERN = /^[6-9]\d{9}$/; // Indian 10-digit mobile number

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: [true, 'First name is required.'], trim: true, maxlength: 50 },
    lastName: { type: String, required: [true, 'Last name is required.'], trim: true, maxlength: 50 },
    // Stored lowercase, so "Me@Mail.com" and "me@mail.com" are one account.
    email: {
      type: String,
      required: [true, 'Email is required.'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [EMAIL_PATTERN, 'Please enter a valid email address.'],
    },
    // Excluded from queries by default; login asks for it with .select('+password').
    password: { type: String, required: true, select: false },
    // A string, not a Number: phone numbers are identifiers, not quantities.
    number: {
      type: String,
      required: [true, 'Mobile number is required.'],
      trim: true,
      match: [PHONE_PATTERN, 'Please enter a valid 10-digit mobile number.'],
    },
    date: { type: String, required: [true, 'Date of birth is required.'] },
    chatSession: [chatSessionSchema],
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
