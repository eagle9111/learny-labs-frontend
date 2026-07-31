import { create } from 'zustand';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  action?: () => Promise<void>;
  requiredInputText?: string;
  placeholderText?: string;
}

interface ConfirmDialogState {
  isOpen: boolean;
  isProcessing: boolean;
  options: ConfirmOptions | null;
  resolver: { resolve: (value: boolean) => void } | null;
  
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export const useConfirmDialogStore = create<ConfirmDialogState>((set, get) => ({
  isOpen: false,
  isProcessing: false,
  options: null,
  resolver: null,

  confirm: (opts: ConfirmOptions) => {
    set({ options: opts, isOpen: true });
    return new Promise<boolean>((resolve) => {
      set({ resolver: { resolve } });
    });
  },

  onConfirm: async () => {
    const { options, resolver } = get();
    if (options?.action) {
      set({ isProcessing: true });
      try {
        await options.action();
        if (resolver) resolver.resolve(true);
      } catch (err) {
        if (resolver) resolver.resolve(false);
      } finally {
        set({ isProcessing: false, isOpen: false, options: null, resolver: null });
      }
    } else {
      if (resolver) resolver.resolve(true);
      set({ isOpen: false, options: null, resolver: null });
    }
  },

  onCancel: () => {
    const { resolver } = get();
    if (resolver) resolver.resolve(false);
    set({ isOpen: false, options: null, resolver: null });
  },
}));
