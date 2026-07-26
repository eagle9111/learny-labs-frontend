export type AlertType = 'error' | 'success' | 'warning' | 'info';

export const showAlert = {
  error: (message: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('app-alert', { detail: { message, type: 'error' } }));
    }
  },
  success: (message: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('app-alert', { detail: { message, type: 'success' } }));
    }
  },
  warning: (message: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('app-alert', { detail: { message, type: 'warning' } }));
    }
  },
  info: (message: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('app-alert', { detail: { message, type: 'info' } }));
    }
  }
};
