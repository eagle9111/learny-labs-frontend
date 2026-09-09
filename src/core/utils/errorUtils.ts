/**
 * Detects whether an error message is a low-level browser/network failure.
 */
export function isRawNetworkError(message?: string): boolean {
  if (!message) return false;
  return /failed to fetch|network\s*error|load failed|net::err|econnrefused|err_connection|networkrequestfailed/i.test(
    message
  );
}

/**
 * Sanitizes technical error messages into clear, human-friendly user feedback.
 */
export function sanitizeUserErrorMessage(message?: string): string {
  if (!message) return 'An unexpected error occurred. Please try again.';
  if (isRawNetworkError(message)) {
    return 'Unable to reach the server. Please check your internet connection and try again.';
  }
  return message;
}

/**
 * Extracts a readable error string from any error type, including Axios errors,
 * FastAPI/Pydantic validation error lists [{ loc, msg, type }], or nested error objects.
 */
export function extractErrorMessage(err: unknown, fallback = 'An unexpected error occurred'): string {
  if (!err) return sanitizeUserErrorMessage(fallback);

  if (typeof err === 'string') {
    return sanitizeUserErrorMessage(err);
  }

  if (Array.isArray(err)) {
    const msgs = err
      .map((item) => {
        if (typeof item === 'string') return item;
        if (typeof item === 'object' && item !== null) {
          if ('msg' in item && typeof item.msg === 'string') return item.msg;
          if ('message' in item && typeof item.message === 'string') return item.message;
          if ('detail' in item) return extractErrorMessage(item.detail, '');
        }
        return '';
      })
      .filter(Boolean);

    return msgs.length > 0 ? msgs.join(', ') : fallback;
  }

  if (typeof err === 'object' && err !== null) {
    const maybeObj = err as {
      response?: {
        data?: {
          detail?: unknown;
          message?: unknown;
        };
      };
      data?: {
        detail?: unknown;
        message?: unknown;
      };
      message?: unknown;
      detail?: unknown;
      msg?: unknown;
    };

    if (maybeObj.response?.data?.detail) {
      return extractErrorMessage(maybeObj.response.data.detail, fallback);
    }

    if (maybeObj.data?.detail) {
      return extractErrorMessage(maybeObj.data.detail, fallback);
    }

    if (maybeObj.response?.data?.message) {
      return extractErrorMessage(maybeObj.response.data.message, fallback);
    }

    if (maybeObj.data?.message) {
      return extractErrorMessage(maybeObj.data.message, fallback);
    }

    if (typeof maybeObj.detail !== 'undefined' && maybeObj.detail !== null) {
      return extractErrorMessage(maybeObj.detail, fallback);
    }

    if (typeof maybeObj.msg === 'string' && maybeObj.msg) {
      return sanitizeUserErrorMessage(maybeObj.msg);
    }

    if (typeof maybeObj.message === 'string' && maybeObj.message) {
      return sanitizeUserErrorMessage(maybeObj.message);
    }
  }

  return sanitizeUserErrorMessage(fallback);
}
