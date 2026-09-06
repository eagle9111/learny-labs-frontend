'use client';

import React from 'react';
import { useCookieConsent } from '@/core/hooks/useCookieConsent';
import { CookieConsentBanner } from './CookieConsentBanner';

export const CookieConsentContainer: React.FC = () => {
  const {
    isBannerOpen,
    isCustomizing,
    analyticsEnabled,
    toggleCustomize,
    toggleAnalytics,
    acceptCookies,
    declineCookies,
    saveCustomPreferences,
  } = useCookieConsent();

  return (
    <CookieConsentBanner
      isOpen={isBannerOpen}
      isCustomizing={isCustomizing}
      analyticsEnabled={analyticsEnabled}
      onToggleCustomize={toggleCustomize}
      onToggleAnalytics={toggleAnalytics}
      onAcceptAll={acceptCookies}
      onDeclineAll={declineCookies}
      onSavePreferences={saveCustomPreferences}
    />
  );
};
