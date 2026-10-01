import React, { useState } from 'react';
import {
  Send,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { AdminSenderEmail } from '../../interfaces/adminEmail.interface';
import { EMAIL_TEMPLATE_PRESETS } from '../../services/adminEmail.service';
import styles from './AdminEmailComposerControls.module.css';

interface AdminEmailComposerControlsProps {
  recipientEmail: string;
  setRecipientEmail: (val: string) => void;
  subject: string;
  setSubject: (val: string) => void;
  headline: string;
  setHeadline: (val: string) => void;
  body: string;
  setBody: (val: string) => void;
  ctaText: string;
  setCtaText: (val: string) => void;
  ctaUrl: string;
  setCtaUrl: (val: string) => void;
  signOff: string;
  setSignOff: (val: string) => void;
  senderAddress: AdminSenderEmail;
  setSenderAddress: (val: AdminSenderEmail) => void;
  includeUnsubscribe: boolean;
  setIncludeUnsubscribe: (val: boolean) => void;

  onApplyTemplate: (templateId: string) => void;
  onSetQuickRecipient: (target: string) => void;

  isValid: boolean;
  validationError: string | null;
  isSubmitting: boolean;
  onOpenConfirmModal: () => void;
  successMessage?: string | null;
  errorMessage?: string | null;
  resolvedStudentName?: string | null;
  isLookingUpUser?: boolean;
}

export const AdminEmailComposerControls: React.FC<AdminEmailComposerControlsProps> = ({
  recipientEmail,
  setRecipientEmail,
  subject,
  setSubject,
  headline,
  setHeadline,
  body,
  setBody,
  ctaText,
  setCtaText,
  ctaUrl,
  setCtaUrl,
  signOff,
  setSignOff,
  senderAddress,
  setSenderAddress,
  includeUnsubscribe,
  setIncludeUnsubscribe,
  onApplyTemplate,
  onSetQuickRecipient,
  isValid,
  validationError,
  isSubmitting,
  onOpenConfirmModal,
  successMessage,
  errorMessage,
  resolvedStudentName,
  isLookingUpUser,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    EMAIL_TEMPLATE_PRESETS[0].id
  );

  const handleSelectTemplate = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateId = e.target.value;
    setSelectedTemplateId(templateId);
    onApplyTemplate(templateId);
  };

  return (
    <div className={styles.composerContainer}>
      {/* 1 Category Selector that fills the email */}
      <div className={styles.categoryBar}>
        <label className={styles.categoryLabel} htmlFor="categorySelect">
          Select Category Template (Auto-fills entire email)
        </label>
        <select
          id="categorySelect"
          className={styles.categorySelect}
          value={selectedTemplateId}
          onChange={handleSelectTemplate}
        >
          {EMAIL_TEMPLATE_PRESETS.map((tmpl) => (
            <option key={tmpl.id} value={tmpl.id}>
              {tmpl.title}
            </option>
          ))}
        </select>
      </div>

      {/* Sender Email Address Selector */}
      <div className={styles.formGroup}>
        <div className={styles.labelRow}>
          <label className={styles.fieldLabel}>Send From:</label>
          <span className={styles.fieldHint}>Select authenticated domain sender</span>
        </div>
        <div className={styles.senderOptionsRow}>
          <button
            type="button"
            className={`${styles.senderOptionBtn} ${
              senderAddress === AdminSenderEmail.NOREPLY ? styles.senderOptionActive : ''
            }`}
            onClick={() => setSenderAddress(AdminSenderEmail.NOREPLY)}
          >
            <span className={styles.senderOptionEmail}>noreply@learny-labs.com</span>
            <span className={styles.senderOptionDesc}>Announcements & System Notices</span>
          </button>
          <button
            type="button"
            className={`${styles.senderOptionBtn} ${
              senderAddress === AdminSenderEmail.HELP ? styles.senderOptionActive : ''
            }`}
            onClick={() => setSenderAddress(AdminSenderEmail.HELP)}
          >
            <span className={styles.senderOptionEmail}>help@learny-labs.com</span>
            <span className={styles.senderOptionDesc}>Direct Support & 1-on-1 Help</span>
          </button>
          <button
            type="button"
            className={`${styles.senderOptionBtn} ${
              senderAddress === AdminSenderEmail.SALES ? styles.senderOptionActive : ''
            }`}
            onClick={() => setSenderAddress(AdminSenderEmail.SALES)}
          >
            <span className={styles.senderOptionEmail}>sales@learny-labs.com</span>
            <span className={styles.senderOptionDesc}>Billing, Receipts & Credit Gifts</span>
          </button>
        </div>
      </div>

      {/* Recipient Input */}
      <div className={styles.formGroup}>
        <div className={styles.labelRow}>
          <label className={styles.fieldLabel} htmlFor="recipientInput">
            To: (Recipient)
          </label>
          <span className={styles.fieldHint}>Email address or &quot;all&quot;</span>
        </div>
        <input
          id="recipientInput"
          type="text"
          className={styles.textInput}
          placeholder="e.g. student@gmail.com, or all"
          value={recipientEmail}
          onChange={(e) => setRecipientEmail(e.target.value)}
        />
        {isLookingUpUser && (
          <span className={styles.resolvingHint}>Looking up student details in database...</span>
        )}
        {resolvedStudentName && (
          <div className={styles.resolvedStudentBadge}>
            <span className={styles.resolvedCheck}>✓</span>
            <span>Registered Student: <strong>{resolvedStudentName}</strong> (greetings auto-personalized)</span>
          </div>
        )}
        <div className={styles.chipsRow}>
          <button
            type="button"
            className={styles.chipBtn}
            onClick={() => onSetQuickRecipient('all')}
          >
            📢 Broadcast to All Platform Users (&quot;all&quot;)
          </button>
          <button
            type="button"
            className={styles.chipBtn}
            onClick={() => onSetQuickRecipient('help@learny-labs.com')}
          >
            🧪 Test to help@learny-labs.com
          </button>
        </div>
      </div>

      {/* Subject Line */}
      <div className={styles.formGroup}>
        <label className={styles.fieldLabel} htmlFor="subjectInput">
          Subject:
        </label>
        <input
          id="subjectInput"
          type="text"
          className={styles.textInput}
          placeholder="Subject line..."
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </div>

      {/* Email Card Header (Headline) */}
      <div className={styles.formGroup}>
        <div className={styles.labelRow}>
          <label className={styles.fieldLabel} htmlFor="headlineInput">
            Card Header / Headline:
          </label>
          <span className={styles.fieldHint}>Title shown at the top of the message</span>
        </div>
        <input
          id="headlineInput"
          type="text"
          className={styles.textInput}
          placeholder="Headline or Announcement Title..."
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
        />
      </div>

      {/* Main Email Body Textbox */}
      <div className={styles.formGroup}>
        <div className={styles.labelRow}>
          <label className={styles.fieldLabel} htmlFor="bodyInput">
            Message Body:
          </label>
          <span className={styles.fieldHint}>Edit the content directly</span>
        </div>
        <textarea
          id="bodyInput"
          className={styles.textArea}
          placeholder="Type your email message..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={7}
        />
      </div>

      {/* Call to Action Button Links */}
      <div className={styles.formGroup}>
        <div className={styles.actionHeaderRow}>
          <label className={styles.fieldLabel}>Action Button (Optional Link):</label>
          {(ctaText || ctaUrl) && (
            <button
              type="button"
              className={styles.clearCtaBtn}
              onClick={() => {
                setCtaText('');
                setCtaUrl('');
              }}
            >
              Remove button
            </button>
          )}
        </div>
        <div className={styles.twoColRow}>
          <input
            type="text"
            className={styles.textInput}
            placeholder="Button Text (e.g. Enter Classroom)"
            value={ctaText}
            onChange={(e) => setCtaText(e.target.value)}
          />
          <input
            type="text"
            className={styles.textInput}
            placeholder="URL (e.g. https://learny-labs.com/classroom)"
            value={ctaUrl}
            onChange={(e) => setCtaUrl(e.target.value)}
          />
        </div>
      </div>

      {/* Sign-off / Ending */}
      <div className={styles.formGroup}>
        <label className={styles.fieldLabel} htmlFor="signOffInput">
          Ending / Sign-off:
        </label>
        <textarea
          id="signOffInput"
          className={styles.textArea}
          rows={2}
          placeholder="Best regards,&#10;The Learny Labs Team"
          value={signOff}
          onChange={(e) => setSignOff(e.target.value)}
        />
      </div>

      {/* Unsubscribe & Preference Link Toggle */}
      <label className={styles.checkboxContainer}>
        <input
          type="checkbox"
          checked={includeUnsubscribe}
          onChange={(e) => setIncludeUnsubscribe(e.target.checked)}
          className={styles.checkboxInput}
        />
        <div className={styles.checkboxTextGroup}>
          <span className={styles.checkboxTitle}>
            Include Unsubscribe & Notification Preferences Footer
          </span>
          <span className={styles.checkboxHint}>
            Appends 1-line footer &amp; standard List-Unsubscribe header for Gmail/Apple Mail compliance. (Recommended for announcements &amp; &quot;all&quot; broadcasts).
          </span>
        </div>
      </label>

      {/* Validation Feedback */}
      {validationError && (
        <div className={styles.validationAlert}>
          <AlertCircle size={15} />
          <span>{validationError}</span>
        </div>
      )}

      {/* Server Error Message */}
      {errorMessage && (
        <div className={styles.validationAlert}>
          <AlertCircle size={15} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Success Banner */}
      {successMessage && (
        <div className={styles.successAlert}>
          <CheckCircle2 size={15} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Actions Footer */}
      <div className={styles.actionsBar}>
        <div className={styles.senderMeta}>
          From: <span className={styles.senderEmailHighlight}>{senderAddress}</span>
        </div>

        <button
          type="button"
          className={styles.sendButton}
          disabled={!isValid || isSubmitting}
          onClick={onOpenConfirmModal}
        >
          <Send size={15} />
          <span>Send Email</span>
        </button>
      </div>
    </div>
  );
};
