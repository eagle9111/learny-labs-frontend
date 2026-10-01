'use client';

import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useAdminEmailComposer } from '../../hooks/useAdminEmailComposer';
import { AdminEmailComposerControls } from '../../components/AdminEmailComposerControls/AdminEmailComposerControls';
import { AdminEmailLivePreview } from '../../components/AdminEmailLivePreview/AdminEmailLivePreview';
import { AdminEmailConfirmModal } from '../../components/AdminEmailConfirmModal/AdminEmailConfirmModal';
import styles from './AdminEmailsView.module.css';

export const AdminEmailsView: React.FC = () => {
  const {
    recipientEmail,
    setRecipientEmail,
    subject,
    setSubject,
    headline,
    setHeadline,
    greeting,
    setGreeting,
    body,
    setBody,
    ctaText,
    setCtaText,
    ctaUrl,
    setCtaUrl,
    signOff,
    setSignOff,
    senderName,
    senderAddress,
    setSenderAddress,
    includeUnsubscribe,
    setIncludeUnsubscribe,
    resolvedStudentName,
    isLookingUpUser,
    previewDevice,
    setPreviewDevice,
    applyTemplate,
    insertGreeting,
    insertEnding,
    insertCta,
    setQuickRecipient,
    isValid,
    validationError,
    isConfirmOpen,
    openConfirmModal,
    closeConfirmModal,
    isSubmitting,
    errorMessage,
    successResult,
    submitSendEmail,
  } = useAdminEmailComposer();

  return (
    <div className={styles.viewContainer}>
      {/* Top Header */}
      <div className={styles.headerSection}>
        <div className={styles.titleArea}>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Email Dispatcher</h1>
            <span className={styles.badgeExecutive}>Pro Desk</span>
          </div>
          <p className={styles.pageSubtitle}>
            Compose minimalist, black-and-white emails sent via authenticated domains (noreply@, help@, or sales@). Select a category to auto-fill the editor, then customize directly.
          </p>
        </div>
      </div>

      {/* Success Notification */}
      {successResult && (
        <div className={styles.alertSuccess}>
          <CheckCircle2 size={18} />
          <span>
            {successResult.message} ({successResult.delivered_count} recipient
            {successResult.delivered_count === 1 ? '' : 's'} delivered)
          </span>
        </div>
      )}

      {/* Global Error Notification */}
      {errorMessage && (
        <div className={styles.alertError}>
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Split Layout: Controls & Live Preview */}
      <div className={styles.layoutGrid}>
        <div className={styles.composerCol}>
          <AdminEmailComposerControls
            recipientEmail={recipientEmail}
            setRecipientEmail={setRecipientEmail}
            subject={subject}
            setSubject={setSubject}
            headline={headline}
            setHeadline={setHeadline}
            body={body}
            setBody={setBody}
            ctaText={ctaText}
            setCtaText={setCtaText}
            ctaUrl={ctaUrl}
            setCtaUrl={setCtaUrl}
            signOff={signOff}
            setSignOff={setSignOff}
            senderAddress={senderAddress}
            setSenderAddress={setSenderAddress}
            includeUnsubscribe={includeUnsubscribe}
            setIncludeUnsubscribe={setIncludeUnsubscribe}
            resolvedStudentName={resolvedStudentName}
            isLookingUpUser={isLookingUpUser}
            onApplyTemplate={applyTemplate}
            onSetQuickRecipient={setQuickRecipient}
            isValid={isValid}
            validationError={validationError}
            isSubmitting={isSubmitting}
            onOpenConfirmModal={openConfirmModal}
            successMessage={successResult ? successResult.message : null}
            errorMessage={errorMessage}
          />
        </div>

        <div className={styles.previewCol}>
          <AdminEmailLivePreview
            recipientEmail={recipientEmail}
            subject={subject}
            headline={headline}
            body={body}
            ctaText={ctaText}
            ctaUrl={ctaUrl}
            signOff={signOff}
            senderAddress={senderAddress}
            includeUnsubscribe={includeUnsubscribe}
            previewDevice={previewDevice}
            onToggleDevice={setPreviewDevice}
            resolvedStudentName={resolvedStudentName}
          />
        </div>
      </div>

      {/* Confirmation Modal */}
      <AdminEmailConfirmModal
        isOpen={isConfirmOpen}
        onClose={closeConfirmModal}
        onConfirm={submitSendEmail}
        isSubmitting={isSubmitting}
        recipientEmail={recipientEmail}
        subject={subject}
        senderName={`${senderName} <${senderAddress}>`}
      />
    </div>
  );
};
