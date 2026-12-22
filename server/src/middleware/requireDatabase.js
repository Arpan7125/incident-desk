import { isDatabaseConnected } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

/** Answers 503 at once while MongoDB is down, instead of letting queries hang. */
export function requireDatabase(req, res, next) {
  if (!isDatabaseConnected()) {
    throw new AppError(503, 'The database is not available. Try again shortly.');
  }
  next();
}
