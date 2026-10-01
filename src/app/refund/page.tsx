import type { Metadata } from 'next';
import React from 'react';
import { LegalLayout } from '@/core/shared/components/LegalLayout/LegalLayout';
import { SUPPORT_EMAIL } from '@/core/utils/support';
import styles from '@/core/shared/components/LegalLayout/LegalLayout.module.css';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: 'Refund Policy | Learny Labs',
  description:
    'Comprehensive refund policy, digital credit economy rules, error compensation in credits, and ticket requirements for Learny Labs.',
  alternates: {
    canonical: `${siteUrl}/refund`,
  },
  openGraph: {
    title: 'Refund Policy | Learny Labs',
    description:
      'Digital credit terms, non-refundable utility policy, and credit replenishment for verified errors.',
    url: `${siteUrl}/refund`,
    type: 'article',
  },
};

export default function RefundPolicyPage() {
  return (
    <LegalLayout
      title="Refund Policy"
      description="Clear policies regarding digital study credits, error compensation, and proof requirements for Learny Labs."
      lastUpdated="September 2026"
      activeTab="refund"
    >
      {/* 1. Ownership & Service Operator */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>1. Project Ownership &amp; Operator</h2>
        <p className={styles.paragraph}>
          Learny Labs (&quot;the Platform,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) is founded, owned, and operated as an independent software business by <strong>ALHASSAN KHALIL</strong> (&quot;the Owner&quot; or &quot;the Operator&quot;), based in Lebanon.
        </p>
        <p className={styles.paragraph}>
          All purchases, credit packages, and transactions initiated on this website are facilitated through authorized payment processors, including Whish Money / Whish Pay, and are governed strictly by these terms.
        </p>
      </section>

      {/* 2. Strict No-Monetary-Refunds Policy */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>2. Strict No Monetary Refunds Policy</h2>
        <p className={styles.paragraph}>
          Learny Labs operates exclusively on a digital utility credit model. All payments made on the platform are for non-tangible, digital study credits.
        </p>
        <div className={styles.legalNotice}>
          <strong>All Sales Are Final:</strong> Under no circumstances does Learny Labs issue monetary, bank, credit card, debit card, or fiat cash refunds once a payment is completed. By completing a transaction via Whish Pay or any authorized payment method, you explicitly acknowledge and agree that your payment is non-refundable in cash.
        </div>
      </section>

      {/* 3. Direct Delivery of Credits */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>3. Immediate Credit Delivery &amp; Account Ownership</h2>
        <p className={styles.paragraph}>
          Upon successful transaction completion through our payment provider, all purchased study credits are deposited directly and immediately into your personal Learny Labs account balance.
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Immediate Digital Property:</strong> Once credits appear in your balance, they are immediately yours to utilize across any interactive Socratic tutoring sessions, dynamic blackboard derivations, document grounding, or adaptive quiz generation.
          </li>
          <li className={styles.listItem}>
            <strong>No Expiration:</strong> Purchased credits do not expire as long as your account remains active and in good standing with our terms.
          </li>
        </ul>
      </section>

      {/* 4. Non-Refundability of Used Credits */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>4. Non-Refundability of Used Credits</h2>
        <p className={styles.paragraph}>
          Credits that have been consumed for tutoring sessions or quiz generation are strictly non-refundable and cannot be reversed or restored under any standard circumstances:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Live Tutoring Minutes:</strong> Credits consumed at the standard rate of 1 credit per active minute of Socratic tutoring are non-refundable once the conversational turn or audio exchange has transpired.
          </li>
          <li className={styles.listItem}>
            <strong>Practice Quizzes &amp; Worksheets:</strong> Credits redeemed for AI question generation and worksheet exports are non-refundable once questions have been generated and displayed.
          </li>
        </ul>
      </section>

      {/* 5. Platform Error Resolution: Credit Replenishment Only */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>5. Technical Discrepancies &amp; Error Resolution (Credits Only)</h2>
        <p className={styles.paragraph}>
          We take platform reliability seriously. If an unexpected technical error, infrastructure failure, or billing glitch occurs that improperly deducts credits or interrupts a session without delivering the service:
        </p>
        <div className={styles.legalNotice}>
          <strong>Compensation in Credits, Never Money:</strong> If an error is verified by our team, we will resolve the issue by returning the corresponding <strong>study credits directly back to your account balance</strong>. We do not provide monetary refunds or cash compensation for errors.
        </div>
      </section>

      {/* 6. Mandatory Proof Requirement: Ticket & History Screenshot */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>6. Mandatory Support Ticket &amp; History Screenshot Requirement</h2>
        <p className={styles.paragraph}>
          To report a technical discrepancy and request credit replenishment, you must contact our official support desk within <strong>seven (7) calendar days</strong> of the incident.
        </p>
        <p className={styles.paragraph}>
          <strong>Required Documentation:</strong> To protect our economy against abuse and ensure honest investigations, the following two items are strictly mandatory:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>1. A Formal Support Ticket:</strong> Contact us through the in-app support form or by emailing <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a> describing the exact nature of the error, the date and time it occurred, and the estimated credits affected.
          </li>
          <li className={styles.listItem}>
            <strong>2. Verifiable History Screenshot:</strong> You must attach a clear screenshot of your in-app <strong>Billing / Transaction History</strong> or <strong>Session History</strong> showing the relevant transaction record, session ID, timestamp, and deducted credits.
          </li>
        </ul>
        <p className={styles.paragraph}>
          Requests submitted without verifiable transaction proof, or requests submitted outside the seven-day window, cannot be honored.
        </p>
      </section>

      {/* 7. Anti-Abuse, Violations & Account Termination */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>7. Abuse, Fraud &amp; Forfeiture</h2>
        <p className={styles.paragraph}>
          Learny Labs reserves the right to deny credit replenishment requests and immediately terminate accounts that engage in:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>Automated bot queries, scripting attacks, or artificial burst traffic attempting to exploit rate limits.</li>
          <li className={styles.listItem}>Fraudulent chargeback claims or submission of doctored/manipulated transaction screenshots.</li>
          <li className={styles.listItem}>Violations of the 4,000,000 daily fair-use token budget or general Terms of Use.</li>
        </ul>
        <p className={styles.paragraph}>
          Accounts terminated for fraudulent or abusive conduct forfeit all accumulated credits without right of reinstatement or financial compensation.
        </p>
      </section>

      {/* 8. Governing Law & Contact */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>8. Governing Law &amp; Contact Information</h2>
        <p className={styles.paragraph}>
          This Refund Policy is governed by and construed in accordance with the laws of <strong>Lebanon</strong>. Any disputes arising in connection with this policy shall be subject to the exclusive jurisdiction of the competent courts of Beirut, Lebanon.
        </p>
        <p className={styles.paragraph}>
          For refund inquiries, credit balance questions, or technical verification, please contact:
        </p>
        <p className={styles.paragraph}>
          <strong>Learny Labs</strong><br />
          Owner: <strong>ALHASSAN KHALIL</strong><br />
          Email: <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a><br />
          Location: Lebanon
        </p>
      </section>
    </LegalLayout>
  );
}
