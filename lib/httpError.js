/**
 * An error with an HTTP status. Throw it from any route or middleware: the
 * central error handler turns it into a JSON response. Express 5 forwards
 * errors thrown in async handlers, so no try/catch wrappers are needed.
 */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}
