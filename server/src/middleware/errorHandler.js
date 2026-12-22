import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, res, next) {
  next(new AppError(404, `No route for ${req.method} ${req.baseUrl}${req.path}`));
}

/** Converts known library errors to an AppError. Returns null for the rest. */
function toAppError(error) {
  if (error instanceof AppError) return error;

  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'Request body is not valid JSON');
  }
  if (error.type === 'entity.too.large') {
    return new AppError(413, 'Request body is too large');
  }
  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.values(error.errors).map(({ path, message }) => ({ field: path, message }));
    return new AppError(400, 'Some fields are not valid', details);
  }
  // Express and its body parser mark other bad requests, such as a broken URL
  // encoding, with a 4xx status.
  if (error.status >= 400 && error.status < 500) {
    return new AppError(error.status, 'The request could not be read');
  }
  return null;
}

// Express recognises an error handler by its four parameters.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  const appError = toAppError(error);

  if (!appError) {
    // Log the real cause, but do not leak internals to the caller.
    console.error(error);
    res.status(500).json({ error: { message: 'Something went wrong on the server' } });
    return;
  }

  res.status(appError.statusCode).json({
    error: { message: appError.message, details: appError.details },
  });
}
