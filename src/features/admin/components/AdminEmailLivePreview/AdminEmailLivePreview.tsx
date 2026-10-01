import React from 'react';
import { Monitor, Smartphone, Mail } from 'lucide-react';
import styles from './AdminEmailLivePreview.module.css';

interface AdminEmailLivePreviewProps {
  recipientEmail: string;
  subject: string;
  headline: string;
  greeting?: string;
  body: string;
  ctaText: string;
  ctaUrl: string;
  signOff: string;
  senderAddress?: string;
  includeUnsubscribe?: boolean;
  previewDevice: 'desktop' | 'mobile';
  onToggleDevice: (device: 'desktop' | 'mobile') => void;
  resolvedStudentName?: string | null;
}

export const AdminEmailLivePreview: React.FC<AdminEmailLivePreviewProps> = ({
  recipientEmail,
  subject,
  headline,
  greeting,
  body,
  ctaText,
  ctaUrl,
  signOff,
  senderAddress = 'noreply@learny-labs.com',
  includeUnsubscribe = false,
  previewDevice,
  onToggleDevice,
  resolvedStudentName,
}) => {
  const nameToUse = resolvedStudentName;
  const fallbackGreeting = nameToUse
    ? `Hi ${nameToUse},`
    : recipientEmail.trim().toLowerCase() === 'all'
    ? 'Hi [Student Name],'
    : 'Hi there,';
  const rawGreeting = greeting && greeting.trim() ? greeting : fallbackGreeting;
  const displayGreeting = nameToUse
    ? rawGreeting.replace(/\[Student Name\]|\[student name\]|\[Name\]|\[name\]|\{name\}|\{student_name\}/g, nameToUse)
    : rawGreeting;
  const displayHeadline = nameToUse
    ? headline.replace(/\[Student Name\]|\[student name\]|\[Name\]|\[name\]|\{name\}|\{student_name\}/g, nameToUse)
    : headline;
  const displayBody = nameToUse
    ? body.replace(/\[Student Name\]|\[student name\]|\[Name\]|\[name\]|\{name\}|\{student_name\}/g, nameToUse)
    : body;

  return (
    <div className={styles.previewContainer}>
      {/* Header Bar */}
      <div className={styles.previewHeader}>
        <div className={styles.previewTitleGroup}>
          <Mail size={15} />
          <span>Live Email Preview</span>
        </div>
        <div className={styles.deviceToggle}>
          <button
            type="button"
            className={`${styles.deviceBtn} ${
              previewDevice === 'desktop' ? styles.deviceBtnActive : ''
            }`}
            onClick={() => onToggleDevice('desktop')}
            title="Desktop view"
            aria-label="Desktop preview"
          >
            <Monitor size={14} />
          </button>
          <button
            type="button"
            className={`${styles.deviceBtn} ${
              previewDevice === 'mobile' ? styles.deviceBtnActive : ''
            }`}
            onClick={() => onToggleDevice('mobile')}
            title="Mobile view"
            aria-label="Mobile preview"
          >
            <Smartphone size={14} />
          </button>
        </div>
      </div>

      {/* Simulated Email Client Bar */}
      <div className={styles.mailClientChrome}>
        <div className={styles.chromeRow}>
          <span className={styles.chromeLabel}>From:</span>
          <span className={styles.chromeValue}>
            Learny Labs &lt;{senderAddress}&gt;
          </span>
        </div>
        <div className={styles.chromeRow}>
          <span className={styles.chromeLabel}>To:</span>
          <span className={styles.chromeValue}>
            {recipientEmail.trim() ? recipientEmail : '(No recipient specified)'}
            {resolvedStudentName ? ` (${resolvedStudentName})` : ''}
          </span>
        </div>
        <div className={styles.chromeRow}>
          <span className={styles.chromeLabel}>Subject:</span>
          <span className={`${styles.chromeValue} ${styles.chromeSubject}`}>
            {subject.trim() ? subject : '(Empty subject)'}
          </span>
        </div>
        {includeUnsubscribe && (
          <div className={styles.gmailUnsubscribeNotice}>
            <span>Gmail RFC 8058 Header: &lt;One-Click Unsubscribe&gt;</span>
            <span className={styles.gmailUnsubscribeAction}>Unsubscribe</span>
          </div>
        )}
      </div>

      {/* Email Body Canvas */}
      <div className={styles.viewport}>
        <div
          className={`${styles.emailCard} ${
            previewDevice === 'desktop' ? styles.desktopWidth : styles.mobileWidth
          }`}
        >
          {/* Top Preheader Bar with Unsubscribe */}
          {includeUnsubscribe && (
            <div className={styles.topPreheaderBar}>
              <span>Official Platform Communication</span>
              <span className={styles.topPreheaderUnsub}>Unsubscribe</span>
            </div>
          )}

          {/* Minimalist Black & White Header */}
          <div className={styles.cardHeader}>
            <h2 className={styles.brandLogo}>LEARNY LABS</h2>
            <p className={styles.brandSubline}>Official Desk</p>
          </div>

          {/* Card Body */}
          <div className={styles.cardBody}>
            {displayHeadline.trim() && (
              <h3 className={styles.headlineText}>{displayHeadline}</h3>
            )}

            {displayGreeting.trim() && (
              <p className={styles.greetingText}>{displayGreeting}</p>
            )}

            <div className={styles.bodyParagraph}>
              {displayBody.trim() ? displayBody : 'Your message text will render here...'}
            </div>

            {ctaText.trim() && (
              <div className={styles.ctaContainer}>
                <a
                  href={ctaUrl.trim() || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.ctaBtn}
                >
                  {ctaText} &rarr;
                </a>
              </div>
            )}

            {signOff.trim() && (
              <div className={styles.signOffBox}>
                {signOff}
              </div>
            )}
          </div>

          {/* Minimalist Footer */}
          <div className={styles.cardFooter}>
            <p className={styles.copyright}>
              © {new Date().getFullYear()} Learny Labs. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
