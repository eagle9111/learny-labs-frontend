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
    // Axios error with response
    const maybeAxios = err as {
      response?: {
        data?: {
          detail?: unknown;
          message?: unknown;
        };
      };
      message?: unknown;
      detail?: unknown;
      msg?: unknown;
    };

    if (maybeAxios.response?.data?.detail) {
      return extractErrorMessage(maybeAxios.response.data.detail, fallback);
    }

    if (maybeAxios.response?.data?.message) {
      return extractErrorMessage(maybeAxios.response.data.message, fallback);
    }

    if (typeof maybeAxios.detail !== 'undefined') {
      return extractErrorMessage(maybeAxios.detail, fallback);
    }

    if (typeof maybeAxios.msg === 'string') {
      return maybeAxios.msg;
    }

    if (typeof maybeAxios.message === 'string') {
      return maybeAxios.message;
    }
  }

  return fallback;
}
