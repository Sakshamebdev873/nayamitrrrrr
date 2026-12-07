import mongoose from 'mongoose';
import multer from 'multer';
import config from '../config.js';
import { HttpError } from '../lib/httpError.js';

export const notFound = (req, res) => {
  res.status(404).json({ success: false, msg: `Route not found: ${req.method} ${req.originalUrl}` });
};

/** Maps known error types to a status code and a message that is safe to show. */
function describe(error) {
  if (error instanceof mongoose.Error.ValidationError) {
    return { status: 400, message: Object.values(error.errors).map((e) => e.message).join(', ') };
  }
  if (error instanceof mongoose.Error.CastError) {
    return { status: 400, message: `Invalid value for ${error.path}` };
  }
  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return { status, message: error.message };
  }
  // HttpError, and errors from Express's own body parser, carry a status.
  const status = error.status || error.statusCode || 500;
  return { status, message: error.message };
}

// Express recognises an error handler by its four parameters, so `next` stays.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (error, req, res, next) => {
  const { status, message } = describe(error);
  // HttpError messages are written for users; any other server error may hold
  // internal details, so it is only shown in development.
  const unexpected = status >= 500 && !(error instanceof HttpError);

  if (unexpected) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }

  res.status(status).json({
    success: false,
    msg: unexpected && !config.isDevelopment ? 'Something went wrong. Please try again.' : message,
    ...(unexpected && config.isDevelopment && { stack: error.stack }),
  });
};
