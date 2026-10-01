'use client';

import React, { Suspense } from 'react';
import { usePaymentReturnHandler } from '../../hooks/usePaymentReturnHandler';

const ReturnHandlerComponent: React.FC = () => {
  usePaymentReturnHandler();
  return null;
};

export const PaymentReturnListener: React.FC = () => {
  return (
    <Suspense fallback={null}>
      <ReturnHandlerComponent />
    </Suspense>
  );
};
