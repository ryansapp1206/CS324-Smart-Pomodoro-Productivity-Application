/* =====================================================================
   DATA ERRORS
   Every data function fails by throwing { code, message }. `message` is
   ready to show the user (screens show it with a Retry button, req 6.5).
   ===================================================================== */

import { t } from '../core/theme-engine.js';

/**
 * Error type for every data failure.
 * @param {string} code        machine-readable reason ('network', 'invalid-email', …) that code can branch on
 * @param {string} messageKey  copy key; translated now through t() so the message matches the active theme
 */
export class DataError extends Error {
  constructor(code, messageKey = 'err.generic') {
    super(t(messageKey));
    this.code = code;
  }
}

// The error used when the backend can't be reached (the screens offer Retry).
export function networkError() {
  return new DataError('network', 'err.network');
}

/** Anything thrown that isn't already a DataError becomes a generic one. */
export function asDataError(error) {
  if (error instanceof DataError) return error;
  // Already has the { code, message } shape (e.g. thrown by a backend), so keep its details.
  if (error && error.code && error.message) return error;
  return new DataError('unknown', 'err.generic');
}
