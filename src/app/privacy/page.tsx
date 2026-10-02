import type { Metadata } from 'next';
import React from 'react';
import { LegalLayout } from '@/core/shared/components/LegalLayout/LegalLayout';
import { SUPPORT_EMAIL } from '@/core/utils/support';
import styles from '@/core/shared/components/LegalLayout/LegalLayout.module.css';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: 'Privacy Policy | Learny Labs',
  description:
    'Detailed privacy policy and data governance practices for the Learny Labs Socratic tutoring platform.',
  alternates: {
    canonical: `${siteUrl}/privacy`,
  },
  openGraph: {
    title: 'Privacy Policy | Learny Labs',
    description:
      'How Learny Labs collects, processes, and protects your educational data, speech streams, blackboard derivations, and diagnostic analytics.',
    url: `${siteUrl}/privacy`,
    type: 'article',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      description="Data handling practices, security controls, subprocessors, and user rights governing the Learny Labs educational platform."
      lastUpdated="September 2026"
      activeTab="privacy"
    >
      {/* 1. Operator Status & Core Commitments */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>1. Platform Operator &amp; Core Commitments</h2>
        <p className={styles.paragraph}>
          Learny Labs (&quot;we,&quot; &quot;us,&quot; or &quot;the Operator&quot;) is founded, developed, and owned by <strong>ALHASSAN KHALIL</strong>, operating as an independent educational technology software enterprise based in Lebanon. It is an independent software business and not an incorporated company, enterprise, or certified academic institution.
        </p>
        <p className={styles.paragraph}>
          This Privacy Policy explains how we collect, use, store, and disclose information when you access our website, use our interactive classroom, upload course materials, or communicate with our services.
        </p>
        <div className={styles.legalNotice}>
          <strong>Zero Model-Training Commitment:</strong> We do not sell, rent, or trade your personal or educational data. Our commercial AI inference providers (Alibaba Cloud / Qwen, DeepSeek, and Google Cloud) do not use prompts, whiteboard calculations, or uploaded course documents submitted through our API integrations to train public foundation models.
        </div>
      </section>

      {/* 2. Information We Collect */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>2. Information We Collect</h2>
        <p className={styles.paragraph}>
          We collect only the technical and educational data necessary to operate interactive Socratic tutoring sessions, generate dynamic blackboard steps, and track learning progress:
        </p>

        <h3 className={styles.subHeading}>A. Account &amp; Authentication Data</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Email &amp; Password Sign-Up:</strong> When you register directly, we collect your display name, email address, and a securely salted password hash. Raw passwords are never stored.
          </li>
          <li className={styles.listItem}>
            <strong>Google OAuth 2.0:</strong> When you sign in with Google, we receive only your Google account identifier, verified email address, display name, and profile picture avatar URL.
          </li>
        </ul>

        <h3 className={styles.subHeading}>B. Live Voice &amp; Speech Recognition</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Real-Time Speech-to-Text (Deepgram):</strong> When your microphone is enabled in a session, audio frames are streamed over an encrypted WebSocket connection directly to Deepgram&apos;s speech recognition API for instantaneous transcription. Audio data is processed in transient memory solely to produce text.
          </li>
          <li className={styles.listItem}>
            <strong>Zero Raw Audio Storage:</strong> We do not record, store, archive, or retain raw microphone audio streams, voice samples, or sound files on our servers or object storage. Once transcribed, audio buffers are immediately discarded.
          </li>
        </ul>

        <h3 className={styles.subHeading}>C. Blackboard State, Transcripts &amp; Study Notes</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Dialogue Transcripts:</strong> Text messages exchanged between you and the Socratic tutor during sessions are saved to your project history so you can review previous discussions.
          </li>
          <li className={styles.listItem}>
            <strong>Dynamic Blackboard Items:</strong> Mathematical formulas (LaTeX/KaTeX), step-by-step proofs, diagrams (Mermaid concept graphs, structured tables, and drawings), and pinned notes generated during study sessions are stored in our relational database.
          </li>
        </ul>

        <h3 className={styles.subHeading}>D. Uploaded Educational Documents</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>PDFs &amp; Lecture Materials:</strong> Syllabi, problem sets, and textbook excerpts you upload to a project are stored in Cloudflare R2 object storage with server-side AES-256 encryption at rest.
          </li>
          <li className={styles.listItem}>
            <strong>Text Extraction:</strong> Extracted document text is indexed to ground the AI tutor in your specific lecture materials and curriculum topics during tutoring sessions.
          </li>
        </ul>

        <h3 className={styles.subHeading}>E. Diagnostic Learning Analytics</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Mastery &amp; Weakness Tracking:</strong> To tailor pedagogical pacing and question difficulty, our system records hesitation intervals before answering, practice quiz accuracy rates, and identified topic weaknesses.
          </li>
        </ul>

        <h3 className={styles.subHeading}>F. Daily Token Budget, Fair Usage &amp; Operational Telemetry</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>4M Daily Token Budget:</strong> To manage compute capacity fairly across all users, we record daily input and output token tallies per account. Token counters reset automatically every 24 hours at 00:00 UTC.
          </li>
          <li className={styles.listItem}>
            <strong>Fair Usage Safeguards:</strong> We track conversational turn frequencies within sliding 60-second time windows and monitor session timer synchronization strictly to detect scripted spam loops, headless bot attacks, or automated API abuse.
          </li>
          <li className={styles.listItem}>
            <strong>Security &amp; Audit Logs:</strong> IP addresses, browser user-agent strings, authentication timestamps, and cryptographic token revocation records are maintained to investigate security incidents and prevent token replay attacks.
          </li>
        </ul>

        <h3 className={styles.subHeading}>G. User Reviews &amp; Testimonials</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Voluntary Feedback:</strong> If you submit a review or rating for Learny Labs, we record your written comments, star rating, display name, and avatar image.
          </li>
          <li className={styles.listItem}>
            <strong>Public Attribution:</strong> Submitted reviews and your public profile name/avatar may be published across our landing pages and marketing materials. You may request removal or anonymization at any time.
          </li>
        </ul>

        <h3 className={styles.subHeading}>H. Administrative Audit &amp; Safety Oversight</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Administrative Access:</strong> The platform Operator and designated system administrators maintain administrative console access to session transcripts, whiteboard items, uploaded files, and operational telemetry. This access is exercised exclusively for platform security, bug diagnostics, anti-abuse investigations, and student safety.
          </li>
        </ul>

        <h3 className={styles.subHeading}>I. Billing &amp; Payment Transactions (Whish Money)</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Secure Payment Processing:</strong> All credit package purchases and financial transactions are processed securely through our authorized payment processor, Whish Money (Whish Pay).
          </li>
          <li className={styles.listItem}>
            <strong>Zero Financial Credential Storage:</strong> Learny Labs never collects, handles, or stores your credit card numbers, debit card details, bank account credentials, or Whish wallet PINs on our servers. All sensitive financial transactions occur exclusively on Whish Pay&apos;s encrypted, PCI-DSS compliant infrastructure.
          </li>
          <li className={styles.listItem}>
            <strong>Transaction Records Retained:</strong> We retain only non-sensitive transactional metadata, including the external transaction reference ID, currency, payment status (Completed, Pending, or Failed), timestamp, and the credit package amount deposited into your account.
          </li>
        </ul>
      </section>

      {/* 3. How We Use Information */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>3. How We Use Your Information</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>Delivering real-time voice tutoring, blackboard problem derivations, and practice quizzes.</li>
          <li className={styles.listItem}>Adapting question difficulty and conversational hints based on your diagnostic learning profile.</li>
          <li className={styles.listItem}>Enforcing the 4,000,000 daily token fair-use budget and verifying credit account balances.</li>
          <li className={styles.listItem}>Processing credit package purchases, issuing transactional confirmations, and reconciling account balances through Whish Money.</li>
          <li className={styles.listItem}>Detecting and mitigating automated bot floods, script loops, and unauthorized access attempts.</li>
          <li className={styles.listItem}>Delivering transactional emails, account verification messages, password reset links, and technical support responses via Zoho Mail.</li>
          <li className={styles.listItem}>Featuring user-submitted testimonials and ratings on our public website.</li>
        </ul>
      </section>

      {/* 4. Third-Party Subprocessors */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>4. Third-Party Infrastructure &amp; Subprocessors</h2>
        <p className={styles.paragraph}>
          We rely on the following third-party infrastructure providers to operate the service:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Alibaba Cloud (Qwen / DashScope):</strong> Primary large language model reasoning provider for Socratic dialogue generation and tool execution via enterprise API (zero model training on API input data).
          </li>
          <li className={styles.listItem}>
            <strong>DeepSeek Inc.:</strong> Auxiliary / fallback large language model reasoning provider via API (zero model training on API input data).
          </li>
          <li className={styles.listItem}>
            <strong>Google LLC / Google Cloud:</strong> Multimodal inference (Gemini models), fallback language reasoning, and optional Google OAuth 2.0 user authentication.
          </li>
          <li className={styles.listItem}>
            <strong>Deepgram Inc.:</strong> Real-time streaming speech-to-text (STT) transcription via WebSocket API (ephemeral processing, no persistent audio storage).
          </li>
          <li className={styles.listItem}>
            <strong>Edge-TTS / Neural Piper:</strong> High-efficiency speech synthesis engines for streaming conversational voice tutor responses.
          </li>
          <li className={styles.listItem}>
            <strong>Cloudflare Inc.:</strong> Content Delivery Network (CDN), Web Application Firewall (WAF), DDoS mitigation, and Cloudflare R2 object storage for encrypted documents and database backups.
          </li>
          <li className={styles.listItem}>
            <strong>Zoho Corporation (Zoho Mail):</strong> Secure SMTP infrastructure for transactional system notifications, password resets, and support correspondence.
          </li>
          <li className={styles.listItem}>
            <strong>Whish Money (Whish Pay):</strong> Authorized payment processing provider for credit pack purchases. When you initiate a payment, your transaction is processed securely through Whish Pay&apos;s infrastructure. We do not store your card numbers or full payment credentials on our servers.
          </li>
        </ul>
      </section>

      {/* 5. Cryptographic Security & Data Protection */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>5. Security Architecture &amp; Data Protection</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Encryption in Transit:</strong> All web traffic, WebSocket streams, and Server-Sent Events (SSE) use TLS 1.3 encryption.
          </li>
          <li className={styles.listItem}>
            <strong>Encryption at Rest:</strong> Uploaded documents and database backup archives stored in Cloudflare R2 are protected by AES-256 server-side encryption. Database storage runs on encrypted block storage volumes.
          </li>
          <li className={styles.listItem}>
            <strong>Token Rotation &amp; Revocation Blocklist:</strong> User sessions use short-lived access tokens (15 minutes) and rotating refresh tokens (30 days). When a user logs out or refreshes their session, the existing token is hashed using SHA-256 and added to a database blocklist with an exact 30-second concurrency grace window to prevent race conditions during concurrent client requests while blocking replay attacks.
          </li>
        </ul>
      </section>

      {/* 6. Your Rights */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>6. Data Subject Rights &amp; Data Portability</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Data Export &amp; Portability:</strong> You can export your session transcripts (available in PDF, TXT, JSON, and Markdown formats), multiple-choice quizzes (as student worksheets or answer keys in PDF), blackboard diagrams, and study notes at any time directly through the platform interface.
          </li>
          <li className={styles.listItem}>
            <strong>Account &amp; Data Deletion (&quot;Right to be Forgotten&quot;):</strong> You can permanently delete your account and all associated data directly via the in-app User Settings modal, or by emailing <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a>. Account deletion immediately purges your uploaded files from Cloudflare R2, removes your user records, session histories, transcripts, and memory profiles from the database, revokes authentication tokens, and clears active session cookies.
          </li>
          <li className={styles.listItem}>
            <strong>Testimonial Removal:</strong> If you previously submitted a review that includes your name or avatar and wish to remove or anonymize it, contact <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a> and we will remove or anonymize it within 48 hours.
          </li>
        </ul>
      </section>

      {/* 7. Cookies */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>7. Cookies, Consent &amp; Local Storage</h2>
        <p className={styles.paragraph}>
          We use cookies and browser storage technologies to maintain authenticated sessions and preserve your classroom configurations:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Authentication Cookies:</strong> Secure <code>HttpOnly</code> cookies (configured with <code>SameSite=None</code> over HTTPS in production and <code>SameSite=Lax</code> in development) are used to manage access and refresh tokens across our application domains. A companion non-HttpOnly flag (<code>logged_in=true</code>) is used solely to minimize unnecessary authentication requests on page load.
          </li>
          <li className={styles.listItem}>
            <strong>Classroom Preferences (Local Storage):</strong> We store your active classroom language selection, microphone standby mode, blackboard drawing preferences (pen width, selected colors), and audio feedback toggles directly in your browser&apos;s local storage.
          </li>
          <li className={styles.listItem}>
            <strong>Cookie Consent &amp; Analytics:</strong> An interactive cookie banner allows you to accept or decline optional analytics. Your consent choice is stored under <code>learny_cookie_consent</code> and synchronized across subdomains.
          </li>
        </ul>
      </section>

      {/* 8. Data Retention */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>8. Data Retention Schedule</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Audio Streams:</strong> 0 seconds (processed exclusively in transient memory; never written to disk).
          </li>
          <li className={styles.listItem}>
            <strong>Transcripts &amp; Whiteboard Notes:</strong> Retained until manually deleted by the user or until account deletion.
          </li>
          <li className={styles.listItem}>
            <strong>Uploaded Documents:</strong> Retained in Cloudflare R2 until deleted by the user or purged upon account deletion.
          </li>
          <li className={styles.listItem}>
            <strong>Revoked Token Blocklist:</strong> Automatically purged by scheduled maintenance jobs after tokens exceed their 30-day expiration lifetime.
          </li>
          <li className={styles.listItem}>
            <strong>Daily Token Usage Logs:</strong> Retained for usage reporting and budget enforcement.
          </li>
        </ul>
      </section>

      {/* 9. Contact */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>9. Contact &amp; Privacy Requests</h2>
        <p className={styles.paragraph}>
          For privacy inquiries, data deletion requests, or questions regarding this policy, contact:
        </p>
        <p className={styles.paragraph}>
          <strong>Learny Labs</strong><br />
          Owner: <strong>ALHASSAN KHALIL</strong><br />
          Email: <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a><br />
          Jurisdiction: Lebanon
        </p>
      </section>
    </LegalLayout>
  );
}

