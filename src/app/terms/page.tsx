import type { Metadata } from 'next';
import React from 'react';
import { LegalLayout } from '@/core/shared/components/LegalLayout/LegalLayout';
import { SUPPORT_EMAIL } from '@/core/utils/support';
import styles from '@/core/shared/components/LegalLayout/LegalLayout.module.css';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: 'Terms of Use | Learny Labs',
  description:
    'Operational rules, credit economy, daily fair-use token quotas, and terms governing your use of the Learny Labs educational platform.',
  alternates: {
    canonical: `${siteUrl}/terms`,
  },
  openGraph: {
    title: 'Terms of Use | Learny Labs',
    description:
      'The operational rules, credit economy, fair-use token limits, and binding terms governing your use of Learny Labs.',
    url: `${siteUrl}/terms`,
    type: 'article',
  },
};

export default function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Use"
      description="Operational policies, credit economy, token quotas, and binding terms governing access to Learny Labs."
      lastUpdated="September 2026"
      activeTab="terms"
    >
      {/* 1. Agreement & Operator Status */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>1. Agreement to Terms &amp; Operator Status</h2>
        <p className={styles.paragraph}>
          These Terms of Use (&quot;Terms&quot;) constitute a legally binding agreement between you (&quot;Student,&quot; &quot;User,&quot; or &quot;you&quot;) and <strong>Learny Labs</strong>, founded, developed, and owned by <strong>ALHASSAN KHALIL</strong> (&quot;the Owner,&quot; &quot;the Operator,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;), operating as an independent educational software enterprise based in Lebanon.
        </p>
        <p className={styles.paragraph}>
          By creating an account, accessing the website, or using any part of the interactive Socratic blackboard tutoring platform, you agree to be bound by these Terms, our Privacy Policy, and our Refund Policy. If you do not agree, you must discontinue using the platform immediately.
        </p>
        <div className={styles.legalNotice}>
          <strong>Independent Business Disclosure:</strong> Learny Labs is developed, hosted, and operated as an independent software business by owner ALHASSAN KHALIL based in Lebanon. It is not an incorporated enterprise, registered corporation, or accredited educational institution.
        </div>
      </section>

      {/* 2. Eligibility & Account Responsibilities */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>2. Eligibility &amp; Account Security</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Minimum Age &amp; Consent:</strong> You must be at least 13 years old (or at least 16 years old where required by European Union member state laws) to create an account. If you are under the legal age of digital consent in your jurisdiction, you may only use Learny Labs with the direct consent and supervision of a parent, legal guardian, or authorized educational institution who agrees to be bound by these Terms.
          </li>
          <li className={styles.listItem}>
            <strong>Account Confidentiality:</strong> You are responsible for safeguarding your login credentials. You must immediately notify the Operator at <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a> if you detect any unauthorized access to your account.
          </li>
        </ul>
      </section>

      {/* 3. Platform Capabilities & Socratic Services */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>3. Real-Time Platform Features</h2>
        <p className={styles.paragraph}>
          Learny Labs provides real-time AI-assisted educational tools designed to guide student reasoning:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Socratic Voice Tutoring:</strong> Conversational, real-time dialogue powered by speech-to-text transcription (Deepgram), reasoning dialogue models, and neural voice synthesis. The tutor guides you through problem-solving using Socratic questions rather than supplying direct answers.
          </li>
          <li className={styles.listItem}>
            <strong>Dynamic Blackboard:</strong> Step-by-step mathematical proofs rendered in LaTeX/KaTeX, interactive concept graphs (Mermaid diagrams), data charts, and vector sketches synchronized with the audio stream.
          </li>
          <li className={styles.listItem}>
            <strong>Course Material Grounding:</strong> Encrypted document storage (Cloudflare R2) enabling the AI tutor to ground discussions in your uploaded lecture slides, syllabi, and problem sets.
          </li>
          <li className={styles.listItem}>
            <strong>Diagnostic Learning Analytics:</strong> Automated tracking of answer hesitation, concept mastery levels, and topic weaknesses to dynamically calibrate pedagogical depth.
          </li>
          <li className={styles.listItem}>
            <strong>Adaptive Quizzes &amp; Exports:</strong> Multi-topic multiple-choice question (MCQ) generation, self-service PDF worksheet exports (student tests and instructor answer keys), and multi-format transcript downloads (PDF, TXT, JSON, Markdown).
          </li>
        </ul>
      </section>

      {/* 4. Administrative Controls & Safety Oversight */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>4. Administrative Access &amp; Safety Oversight</h2>
        <p className={styles.paragraph}>
          To protect infrastructure, ensure fair compute allocation, verify academic integrity, and troubleshoot technical errors, the Operator maintains administrative controls over the service.
        </p>
        <p className={styles.paragraph}>
          <strong>Administrative Data Visibility:</strong> You acknowledge that the Operator has administrative visibility into stored session records, including conversation transcripts, whiteboard items, uploaded documents, token usage counts, and operational telemetry. This access is exercised solely for platform diagnostics, anti-abuse mitigation, student safety, and legal compliance.
        </p>
      </section>

      {/* 5. Credit Economy, Daily Token Quotas & Fair Usage */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>5. Credit Economy, Token Quotas &amp; Fair Usage Policy</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Digital Utility Credits &amp; Strict No-Cash-Refund Policy:</strong> Learny Labs operates on a digital credit system. Credits are consumed on a per-service basis:
            <ul className={styles.bulletList}>
              <li className={styles.listItem}>Live Tutoring: 1 credit = 1 minute of live interactive voice tutoring powered by high-speed Qwen 3.8 Flash (e.g. Starter Pack of 170 credits = approximately 2 Hours 50 Mins).</li>
              <li className={styles.listItem}>Practice Quizzes: 1 credit = 4 generated multiple-choice quiz questions (e.g. 170 credits = approximately 680 questions).</li>
              <li className={styles.listItem}>Baseline credit rate: 48 credits = $1.00 USD (with tiered volume discounts on larger credit packages).</li>
            </ul>
            Purchased credits are delivered directly to your account balance upon payment and become your immediate property. Credits represent a digital utility license for on-platform learning. <strong>All purchases are final, and we do not issue monetary or fiat cash refunds under any circumstance.</strong> Used credits cannot be refunded or reversed. If a verified technical error occurs, we return study credits directly to your account (never cash), upon submission of a support ticket and a verifiable screenshot of your history. For full terms, review our <a href="/refund" className={styles.link}>Refund Policy</a>.
          </li>
          <li className={styles.listItem}>
            <strong>Pay-Once Session Guarantee:</strong> When you start a tutoring session, your purchased minutes are protected against arbitrary interruptions, provided your interactions follow authentic human study behavior and comply with our fair-usage rules.
          </li>
          <li className={styles.listItem}>
            <strong>4 Million Daily Token Fair-Use Ceiling:</strong> To ensure high-speed response times and protect shared server capacity, each user account is allocated a daily fair-use budget of <strong>4,000,000 (4 Million) AI tokens per 24-hour day</strong>. Your token budget automatically resets every day at midnight (<code>00:00</code> local time). Token counters track input prompts, retrieved syllabus excerpts, blackboard card operations, and AI responses in real time.
          </li>
          <li className={styles.listItem}>
            <strong>Automated Anti-Abuse Rules:</strong> To protect compute infrastructure against denial-of-service, automated scraping bots, or script loops, sessions are continuously evaluated by two algorithmic safeguards:
            <ul className={styles.bulletList}>
              <li className={styles.listItem}><strong>Burst Velocity:</strong> Generating more than 15 conversational turns within any 60-second sliding window.</li>
              <li className={styles.listItem}><strong>Session Compute Cap:</strong> A standard single-session compute allowance of $0.50 calculated from input and output tokens at current provider rates ($0.10 per 1M input tokens, $0.40 per 1M output tokens on Qwen 3.8 Flash). When a session is near completion, an automatic grace allowance expands this up to $0.55 so legitimate students finish their session smoothly without interruption.</li>
            </ul>
          </li>
          <li className={styles.listItem}>
            <strong>Protective Session Pause (Zero Data Loss):</strong> If a session triggers an automated abuse threshold, it is placed in a temporary paused state; <strong>your session is never deleted or canceled</strong>. All whiteboard notes, equations, transcripts, and unused purchased minutes are saved. You can request an immediate unfreeze directly through the in-session dialog or by emailing <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a>, where an operator will review and reactivate legitimate sessions promptly.
          </li>
          <li className={styles.listItem}>
            <strong>Promotional Pricing &amp; Checkout Grace Window:</strong> Promotional discounts and sale prices on credit packages apply only during their published promotional windows. To prevent unexpected price changes during active checkouts, our system provides a 5-minute validation grace window honoring the displayed promotional rate.
          </li>
        </ul>
      </section>

      {/* 6. Intellectual Property & Reviews */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>6. Intellectual Property, User Content &amp; Testimonials</h2>
        <p className={styles.paragraph}>
          <strong>Student Ownership:</strong> You retain complete ownership of all personal study notes, handwritten equations, drawings, uploaded lecture files, and submitted questions. You grant Learny Labs only a non-exclusive, worldwide license to process, store, and display your content solely as necessary to deliver the educational services to you.
        </p>
        <p className={styles.paragraph}>
          The Learny Labs software, code, user interface designs, blackboard algorithms, and visual branding are the proprietary property of the Operator.
        </p>
        <div className={styles.legalNotice}>
          <strong>User Reviews &amp; Testimonials:</strong> If you choose to submit a review, rating, or testimonial regarding Learny Labs:
          <ul className={`${styles.bulletList} ${styles.noticeList}`}>
            <li className={styles.listItem}>
              You grant Learny Labs a perpetual, royalty-free, worldwide license to display, publish, and translate your review across our website, marketing materials, and promotional platforms.
            </li>
            <li className={styles.listItem}>
              You authorize Learny Labs to display your public profile attributes (such as your display name and avatar) alongside your review. You may request removal or anonymization at any time by contacting <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a>.
            </li>
          </ul>
        </div>
      </section>

      {/* 7. Acceptable Use & Termination */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>7. Acceptable Use, Prohibited Conduct &amp; Account Termination</h2>
        <p className={styles.paragraph}>
          You agree to use Learny Labs strictly for lawful educational purposes. Prohibited activities include:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>Using the live voice tutor to cheat during active, proctored examinations in violation of academic honor codes.</li>
          <li className={styles.listItem}>Automated bot scraping, reverse engineering system prompts, or exploiting API endpoints.</li>
          <li className={styles.listItem}>Deploying automated loop scripts, bot scrapers, or rapid burst queries designed to circumvent rate limits.</li>
          <li className={styles.listItem}>Attempting SQL injection, token forgery, unauthorized access, or denial-of-service attacks.</li>
          <li className={styles.listItem}>Uploading unlawful, malicious, or copyright-infringing documents.</li>
        </ul>
        <div className={styles.legalNotice}>
          <strong>Suspension &amp; Termination for Cause:</strong>
          <p className={`${styles.paragraph} ${styles.noticeParagraph}`}>
            Learny Labs reserves the right to immediately suspend, restrict, or permanently terminate any user account, study project, or session if the Operator reasonably determines that you have violated these Terms, engaged in fraudulent activity, or compromised platform security.
          </p>
          <p className={`${styles.paragraph} ${styles.noticeParagraphLast}`}>
            <strong>Forfeiture of Credits for Abuse:</strong> Accounts terminated for malicious behavior, system abuse, or payment fraud are final and not subject to refund or credit reinstatement.
          </p>
        </div>
      </section>

      {/* 8. Educational & AI Disclaimers */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>8. AI Output &amp; Educational Disclaimers</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Study Companion Only:</strong> Learny Labs is an assistive educational tool. It is not an accredited school, certified academic institution, or substitute for formal coursework. The platform makes no guarantees regarding course grades, exam results, or academic certifications.
          </li>
          <li className={styles.listItem}>
            <strong>Independent Verification:</strong> Large language models may occasionally generate incorrect formulas, incomplete derivations, or inaccurate explanations. You are responsible for verifying all calculations and derivations against official course materials.
          </li>
        </ul>
      </section>

      {/* 9. Disclaimer of Warranties & Limitation of Liability */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>9. Disclaimer of Warranties &amp; Limitation of Liability</h2>
        <p className={styles.paragraph}>
          LEARNY LABS IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
        </p>
        <p className={styles.paragraph}>
          TO THE FULLEST EXTENT PERMITTED BY LAW, THE OPERATOR SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL, OR PUNITIVE DAMAGES, OR LOSS OF DATA, REPUTATION, OR ACADEMIC STANDING ARISING FROM YOUR USE OF THE SERVICE.
        </p>
        <p className={styles.paragraph}>
          THE TOTAL AGGREGATE LIABILITY OF THE OPERATOR FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THESE TERMS OR THE SERVICE SHALL NOT EXCEED THE TOTAL AMOUNT ACTUALLY PAID BY YOU TO LEARNY LABS IN THE PRECEDING TWELVE (12) MONTHS, OR ONE HUNDRED US DOLLARS ($100.00 USD), WHICHEVER IS LESS.
        </p>
      </section>

      {/* 10. Governing Law & Contact */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>10. Governing Law &amp; Dispute Resolution</h2>
        <p className={styles.paragraph}>
          These Terms and any disputes arising out of or related to them shall be governed by and construed in accordance with the laws of <strong>Lebanon</strong>, without regard to conflict of law principles. Any legal action or proceeding arising under these Terms shall be brought exclusively in the competent courts located in Beirut, Lebanon.
        </p>
        <p className={styles.paragraph}>
          For questions, legal notices, or support regarding these Terms, contact:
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

