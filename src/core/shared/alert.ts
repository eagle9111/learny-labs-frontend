export type AlertType = 'error' | 'success' | 'warning' | 'info';

const sanitizeMessage = (msg: unknown): string => {
  if (typeof msg === 'string') return msg;
  if (Array.isArray(msg)) {
    return msg
      .map((m) => {
        if (typeof m === 'object' && m !== null) {
          const item = m as Record<string, unknown>;
          return (item.msg as string) || (item.detail as string) || JSON.stringify(m);
        }
        return String(m);
      })
      .join(', ');
  }
  if (typeof msg === 'object' && msg !== null) {
    const obj = msg as Record<string, unknown>;
    return (obj.msg as string) || (obj.detail as string) || (obj.message as string) || JSON.stringify(msg);
  }
  return String(msg || '');
};

export const showAlert = {
  error: (message: unknown) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('app-alert', { detail: { message: sanitizeMessage(message), type: 'error' } })
      );
    }
  },
  success: (message: unknown) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('app-alert', { detail: { message: sanitizeMessage(message), type: 'success' } })
      );
    }
  },
  warning: (message: unknown) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('app-alert', { detail: { message: sanitizeMessage(message), type: 'warning' } })
      );
    }
  },
  info: (message: unknown) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('app-alert', { detail: { message: sanitizeMessage(message), type: 'info' } })
      );
    }
  },
};
