'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  action?: () => Promise<void>;
  requiredInputText?: string;
  placeholderText?: string;
}

interface ConfirmDialogContextType {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  isOpen: boolean;
  isProcessing: boolean;
  options: ConfirmOptions | null;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

const ConfirmDialogContext = createContext<ConfirmDialogContextType | undefined>(undefined);

export const ConfirmDialogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [resolver, setResolver] = useState<{ resolve: (value: boolean) => void } | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    setOptions(opts);
    setIsOpen(true);
    return new Promise<boolean>((resolve) => {
      setResolver({ resolve });
    });
  }, []);

  const onConfirm = useCallback(async () => {
    if (options?.action) {
      setIsProcessing(true);
      try {
        await options.action();
        if (resolver) resolver.resolve(true);
      } catch (err) {
        if (resolver) resolver.resolve(false);
      } finally {
        setIsProcessing(false);
        setIsOpen(false);
        setOptions(null);
        setResolver(null);
      }
    } else {
      if (resolver) resolver.resolve(true);
      setIsOpen(false);
      setOptions(null);
      setResolver(null);
    }
  }, [resolver, options]);

  const onCancel = useCallback(() => {
    if (resolver) resolver.resolve(false);
    setIsOpen(false);
    setOptions(null);
    setResolver(null);
  }, [resolver]);

  return (
    <ConfirmDialogContext.Provider value={{ confirm, isOpen, isProcessing, options, onConfirm, onCancel }}>
      {children}
    </ConfirmDialogContext.Provider>
  );
};

export const useConfirm = () => {
  const context = useContext(ConfirmDialogContext);
  if (context === undefined) {
    throw new Error('useConfirm must be used within a ConfirmDialogProvider');
  }
  return context;
};
