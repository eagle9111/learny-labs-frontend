/**
 * Extracts a readable error string from any error type, including Axios errors,
 * FastAPI/Pydantic validation error lists [{ loc, msg, type }], or nested error objects.
 */
export function extractErrorMessage(err: unknown, fallback = 'An unexpected error occurred'): string {
  if (!err) return fallback;

  if (typeof err === 'string') {
    return err;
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
      return maybeObj.msg;
    }

    if (typeof maybeObj.message === 'string' && maybeObj.message) {
      return maybeObj.message;
    }
  }

  return fallback;
}
