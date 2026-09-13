import type { Metadata } from 'next';
import React from 'react';
import { LegalLayout } from '@/core/shared/components/LegalLayout/LegalLayout';
import { SUPPORT_EMAIL } from '@/core/utils/support';
import styles from '@/core/shared/components/LegalLayout/LegalLayout.module.css';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: 'Terms of Use & Student Service Agreement',
  description:
    'The operational rules, fair-use daily token limits, credit economy, and binding terms governing your use of the Learny Labs smart blackboard tutoring platform.',
  alternates: {
    canonical: `${siteUrl}/terms`,
  },
  openGraph: {
    title: 'Terms of Use & Student Service Agreement | Learny Labs',
    description:
      'The operational rules, fair-use daily token limits, and binding terms governing your use of Learny Labs.',
    url: `${siteUrl}/terms`,
    type: 'article',
  },
};

export default function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Use"
      description="The operational rules, fair-use daily token limits, credit economy, administrative rights, and binding terms governing your use of Learny Labs."
      lastUpdated="August 29, 2026"
      activeTab="terms"
    >
      {/* 1. Agreement to Terms & Operator Status */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>1. Agreement to Terms &amp; Operator Identification</h2>
        <p className={styles.paragraph}>
          These Terms of Use (&quot;Terms&quot;) constitute a legally binding agreement between you (as an individual learner) and <strong>Learny Labs</strong> (operated as an independent educational business by a sole proprietor and software creator, &quot;the Operator,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;).
        </p>
        <p className={styles.paragraph}>
          By creating an account, accessing our website, or using any part of the Learny Labs smart blackboard tutoring platform, you acknowledge that you have read, understood, and agree to be bound by these Terms and our Privacy Policy.
        </p>
        <div className={styles.legalNotice}>
          <strong>Independent Business Disclosure:</strong> Learny Labs is developed, hosted, and operated as an independent business by a sole proprietor based in Lebanon. It is not an incorporated enterprise, registered corporation, or certified academic institution.
        </div>
      </section>

      {/* 2. Eligibility & Account Security */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>2. Eligibility &amp; Account Responsibility</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Age Requirements &amp; Student Consent (GDPR Art. 8 &amp; COPPA):</strong> You must be at least 13 years of age (or at least 16 in European Union jurisdictions where national law mandates 16, such as Germany and France) to create an independent account. If you are under the applicable age of digital consent, you represent and confirm that your parent, legal guardian, or authorized educational institution has reviewed, approved, and agreed to these Terms on your behalf.
          </li>
          <li className={styles.listItem}>
            <strong>Account Security:</strong> You are solely responsible for maintaining the confidentiality of your authentication credentials. You agree to notify us immediately at <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a> if you suspect any unauthorized access.
          </li>
        </ul>
      </section>

      {/* 3. Platform Capabilities & Features */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>3. Real-Time Platform Features</h2>
        <p className={styles.paragraph}>
          Learny Labs provides real-time AI-powered STEM and humanities study assistance, including:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Interactive Socratic Voice Tutoring:</strong> Real-time voice interaction powered by Deepgram streaming speech-to-text, reasoning dialogue, step-by-step inquiry, and neural speech synthesis.
          </li>
          <li className={styles.listItem}>
            <strong>Smart Dynamic Blackboard:</strong> Real-time vector card generation, mathematical notation (LaTeX/KaTeX), step-by-step derivations, and interactive diagrams.
          </li>
          <li className={styles.listItem}>
            <strong>Document &amp; PDF Grounding:</strong> Uploading lecture notes, textbooks, and syllabus PDFs securely stored in encrypted Cloudflare R2 storage for context-aware tutoring.
          </li>
          <li className={styles.listItem}>
            <strong>Diagnostic Learning Analytics:</strong> Tracking hesitation patterns, concept mastery levels, and personalized weakness curves.
          </li>
          <li className={styles.listItem}>
            <strong>Adaptive Quizzes &amp; Exports:</strong> Generating multiple-choice questions (MCQs), instant scoring, and PDF study sheet exports.
          </li>
        </ul>
      </section>

      {/* 4. User Roles & Governance */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>4. User Roles &amp; Administrative Controls</h2>
        <h3 className={styles.subHeading}>A. Individual Learner</h3>
        <p className={styles.paragraph}>
          Individual learners have access to live blackboard sessions, personal study projects, diagnostic reports, practice quizzes, and note exportation.
        </p>

        {/* Organization / Academy Administrator (commented out for this release)
        <h3 className={styles.subHeading}>B. Organization / Academy Administrator</h3>
        <p className={styles.paragraph}>
          Organization administrators have the ability to invite students via join codes, allocate organizational credits, and review aggregate student diagnostic trends.
        </p>
        */}

        <h3 className={styles.subHeading}>B. Super Administrator (Operator)</h3>
        <p className={styles.paragraph}>
          The platform Operator maintains the right to manage system configurations, review and seed pricing packages, adjust credit allocations, investigate security alerts, and block abusive accounts.
        </p>
        <p className={styles.paragraph}>
          <strong>Administrative Data Visibility &amp; Safety Oversight:</strong> You explicitly acknowledge and agree that the Operator and authorized administrative personnel possess complete, direct visibility into all user and session data stored on the platform. This administrative access includes—but is not limited to—live and archived session transcripts, whiteboard notes and drawings, mathematical diagrams, uploaded syllabus PDFs, interaction timestamps, audio transcription logs, and security telemetry. Such visibility is strictly maintained for technical diagnostics, anti-cheat enforcement, platform security, student safety, quality assurance, and legal compliance.
        </p>
      </section>

      {/* 5. Credit Economy, Daily Token Quotas & Fair Usage */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>5. Credit Economy, Session Guarantees &amp; Fair Usage Policy</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Digital Utility Credits:</strong> Learny Labs operates on a digital credit economy. Credits are consumed on a per-service basis for live voice classroom minutes and multiple-choice question generations. Credits hold no monetary cash value and are non-refundable once activated.
          </li>
          <li className={styles.listItem}>
            <strong>Pay-Once Session Guarantee:</strong> Purchased tutoring sessions entitle learners to complete their paid duration without artificial mid-session cutoffs, provided interactions conform to human study patterns and the anti-abuse standards set forth herein.
          </li>
          <li className={styles.listItem}>
            <strong>1.5 Million Daily Token Fair-Use Ceiling:</strong> To guarantee lightning-fast response times, protect infrastructure from automated bot scraping, and maintain equal server availability for all students, <strong>every user account is granted a daily fair-use budget of up to 1,500,000 (1.5 Million) AI tokens per 24-hour UTC day</strong>.
          </li>
          <li className={styles.listItem}>
            <strong>Daily Reset Window:</strong> Your 1.5M daily token budget automatically resets every day at <code>00:00 UTC</code>. Token consumption tracks input prompts, retrieved syllabus contexts, blackboard cards, and AI generation tokens.
          </li>
          <li className={styles.listItem}>
            <strong>Automated Fair Usage &amp; Anti-Abuse Rules:</strong> To protect platform computational integrity and prevent denial-of-service attacks or automated script loops, sessions are monitored by automated protective safeguards:
            <ul className={styles.bulletList}>
              <li className={styles.listItem}><strong>Burst Velocity:</strong> Repeated queries exceeding 8 conversational turns within any 60-second sliding window are recognized as non-human/scripted behavior.</li>
              <li className={styles.listItem}><strong>Timer Evasion:</strong> Generating disproportionate compute (&gt;200,000 tokens) while bypassing, disconnecting, or halting session timer synchronization.</li>
              <li className={styles.listItem}><strong>Extreme Token Ceiling:</strong> Single sessions exceeding 2,000,000 total tokens (more than five times standard consumption for a full session).</li>
            </ul>
          </li>
          <li className={styles.listItem}>
            <strong>Temporary Safety Pause &amp; Instant Review:</strong> In the event a session triggers an automated abuse threshold, it is placed in a protective paused state—<strong>it is never canceled, wiped, or deleted</strong>. All study notes, whiteboard diagrams, transcripts, and remaining purchased time are securely saved. Students may immediately request an unfreeze review via the in-session contact form or by contacting <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a>, where an operator will review and reactivate legitimate sessions promptly.
          </li>
          <li className={styles.listItem}>
            <strong>Usage Estimates:</strong> Any session durations (e.g., &quot;~5 Hours Live Session&quot;) or question quantities (e.g., &quot;~2,700 MCQ Questions&quot;) shown on pricing packs represent approximations based on standard dialogue length. Actual credit consumption varies depending on student speaking speed and problem complexity.
          </li>
          <li className={styles.listItem}>
            <strong>Promotional Sales:</strong> Time-bounded promotional sales and discount badges configured on credit packs are active only during their specified sale duration dates.
          </li>
        </ul>
      </section>

      {/* 6. Content Ownership & Reviews */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>6. Intellectual Property, Content Ownership &amp; User Reviews</h2>
        <p className={styles.paragraph}>
          <strong>You own 100% of your study content:</strong> You retain complete ownership over all study notes, handwritten equations, drawings, uploaded PDF documents, and personal study questions. You grant Learny Labs only a limited, non-exclusive license to process and render your content to deliver tutoring services to you.
        </p>
        <p className={styles.paragraph}>
          The Learny Labs software, user interface design, blackboard algorithms, and visual branding are the property of the Operator.
        </p>
        <div className={styles.legalNotice}>
          <strong>User Reviews, Testimonials &amp; Public Attribution:</strong> If you submit, post, or transmit any review, rating, testimonial, or feedback (&quot;Review&quot;) regarding Learny Labs:
          <ul className={`${styles.bulletList} ${styles.noticeList}`}>
            <li className={styles.listItem}>
              You grant Learny Labs an irrevocable, perpetual, royalty-free, worldwide, transferable license to display, publish, distribute, translate, and showcase your Review on the platform, public website, marketing materials, and promotional channels for all users.
            </li>
            <li className={styles.listItem}>
              You expressly grant Learny Labs the right to publicly display your profile information—including your name (or first name), username, and profile picture/avatar—alongside your submitted Review.
            </li>
          </ul>
        </div>
      </section>

      {/* 7. Acceptable Use & Academic Integrity */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>7. Acceptable Use, Unilateral Termination &amp; Anti-Abuse Standards</h2>
        <p className={styles.paragraph}>
          You agree not to misuse the platform. Prohibited activities include:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>Using the live AI tutor to cheat during live proctored academic examinations in violation of your school&apos;s Honor Code.</li>
          <li className={styles.listItem}>Automated bot scraping, reverse engineering system prompts, or exploiting API endpoints.</li>
          <li className={styles.listItem}>Deploying automated loop scripts, timer evasion tools, or rapid burst querying designed to bypass session limits.</li>
          <li className={styles.listItem}>Attempting SQL injection, token forgery, unauthorized access, or DDoS attacks.</li>
          <li className={styles.listItem}>Uploading unlawful, abusive, defamatory, or copyright-infringing documents.</li>
        </ul>
        <div className={styles.legalNotice}>
          <strong>Unilateral Suspension, Blocking &amp; No Right of Appeal:</strong>
          <p className={`${styles.paragraph} ${styles.noticeParagraph}`}>
            Learny Labs reserves the absolute, unilateral right to immediately suspend, freeze, block, restrict access to, or permanently terminate any user account, study project, or classroom session at any time, with or without prior notice, if the Operator detects, suspects, or determines in its sole discretion that an account has violated these Terms, engaged in prohibited or abusive activity, compromised system security, or where the Operator deems action necessary for safety or operational integrity.
          </p>
          <p className={`${styles.paragraph} ${styles.noticeParagraphLast}`}>
            <strong>No Right of Appeal &amp; Forfeiture of Credits:</strong> Any termination, ban, or account restriction under this section is final and carries <strong>no right of appeal</strong>. If your account or session is terminated or blocked for cause or policy violations, <strong>no refunds, reimbursements, or credit restorations will be granted under any circumstances, even if you have paid for active subscriptions or credit packs</strong>.
          </p>
        </div>
      </section>

      {/* 8. AI Disclaimers */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>8. AI Output &amp; Educational Disclaimers</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Study Aid Only:</strong> Learny Labs is an assistive educational tool. It does not provide certified human instruction, medical advice, legal counsel, or guaranteed exam grades.
          </li>
          <li className={styles.listItem}>
            <strong>Verification Responsibility:</strong> Artificial intelligence models may occasionally generate inaccurate formulas or explanations (&quot;hallucinations&quot;). You are solely responsible for verifying critical facts and calculations.
          </li>
        </ul>
      </section>

      {/* 9. Disclaimer of Warranties & Limitation of Liability */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>9. Disclaimer of Warranties &amp; Limitation of Liability</h2>
        <p className={styles.paragraph}>
          LEARNY LABS IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. TO THE FULLEST EXTENT PERMITTED BY LAW, THE OPERATOR SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL, OR PUNITIVE DAMAGES, OR LOSS OF DATA OR ACADEMIC STANDING.
        </p>
        <p className={styles.paragraph}>
          THE TOTAL AGGREGATE LIABILITY OF THE OPERATOR FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THESE TERMS SHALL NOT EXCEED THE TOTAL AMOUNT ACTUALLY PAID BY YOU TO LEARNY LABS IN THE PRECEDING TWELVE (12) MONTHS, OR ONE HUNDRED US DOLLARS ($100.00 USD), WHICHEVER IS LESS.
        </p>
      </section>

      {/* 10. Governing Law & Contact */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>10. Governing Law &amp; Contact</h2>
        <p className={styles.paragraph}>
          These Terms are governed by and construed in accordance with the laws of <strong>Lebanon</strong>.
        </p>
        <p className={styles.paragraph}>
          If you have questions regarding these Terms or need support, contact:
        </p>
        <p className={styles.paragraph}>
          <strong>Learny Labs (Independent Business Operator)</strong><br />
          Email: <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a>
        </p>
      </section>
    </LegalLayout>
  );
}
