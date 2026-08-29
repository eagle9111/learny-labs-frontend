import React, { useState } from 'react';
import { ShieldAlert, LifeBuoy, Sparkles } from 'lucide-react';
import { ContactSupportModal } from '../ContactSupportModal/ContactSupportModal';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import styles from './AuthBlockedNotice.module.css';

interface AuthBlockedNoticeProps {
  message?: unknown;
  isStudent?: boolean;
  userEmail?: string;
}

export const AuthBlockedNotice: React.FC<AuthBlockedNoticeProps> = ({
  message,
  isStudent = false,
  userEmail = '',
}) => {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const defaultMessage = isStudent
    ? 'Your student account or organization has been disabled. Please contact your organization administrator for assistance.'
    : 'Your account has been deactivated. Please contact support for assistance.';

  const resolvedMessage = extractErrorMessage(message, defaultMessage);
  // Strip raw email references from text if any, keeping it clean and professional
  const cleanMessage = resolvedMessage.replace(/at\s+[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi, 'with our support team.');

  const isCapacityLimit =
    cleanMessage.toLowerCase().includes('capacity') ||
    cleanMessage.toLowerCase().includes('early access') ||
    cleanMessage.toLowerCase().includes('registration closed');

  if (isCapacityLimit) {
    return (
      <>
        <div className={styles.capacityContainer} role="alert">
          <div className={styles.capacityHeader}>
            <Sparkles className={styles.capacityIcon} />
            <h4 className={styles.capacityTitle}>Early Access at Full Capacity 🚀</h4>
          </div>

          <p className={styles.capacityBody}>{cleanMessage}</p>

          <div className={styles.actionRow}>
            <button
              type="button"
              className={styles.capacityButton}
              onClick={() => setIsContactModalOpen(true)}
            >
              <Sparkles className={styles.buttonIcon} />
              <span>Request Priority Access</span>
            </button>
          </div>
        </div>

        <ContactSupportModal
          isOpen={isContactModalOpen}
          onClose={() => setIsContactModalOpen(false)}
          initialEmail={userEmail}
          initialSubject="Early Access Priority Access Request"
        />
      </>
    );
  }

  return (
    <>
      <div className={styles.blockedContainer} role="alert">
        <div className={styles.blockedHeader}>
          <ShieldAlert className={styles.blockedIcon} />
          <h4 className={styles.blockedTitle}>
            {isStudent ? 'Student Account Restricted' : 'Account Access Restricted'}
          </h4>
        </div>

        <p className={styles.blockedBody}>{cleanMessage}</p>

        {!isStudent && (
          <div className={styles.actionRow}>
            <button
              type="button"
              className={styles.contactSupportButton}
              onClick={() => setIsContactModalOpen(true)}
            >
              <LifeBuoy className={styles.buttonIcon} />
              <span>Contact Support</span>
            </button>
          </div>
        )}
      </div>

      <ContactSupportModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        initialEmail={userEmail}
        initialSubject="Account Reactivation Request"
      />
    </>
  );
};

