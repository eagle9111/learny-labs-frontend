import type { Metadata } from 'next';
import React from 'react';
import { LegalLayout } from '@/core/shared/components/LegalLayout/LegalLayout';
import { SUPPORT_EMAIL } from '@/core/utils/support';
import styles from '@/core/shared/components/LegalLayout/LegalLayout.module.css';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: 'Privacy Policy & Zero AI Model Training Guarantee',
  description:
    'Learn how Learny Labs protects your study data, voice streams, blackboard calculations, and diagnostic records with our zero foundation-model training guarantee.',
  alternates: {
    canonical: `${siteUrl}/privacy`,
  },
  openGraph: {
    title: 'Privacy Policy & Zero AI Model Training Guarantee | Learny Labs',
    description:
      'Learn how Learny Labs protects your study data, voice streams, blackboard calculations, and diagnostic records.',
    url: `${siteUrl}/privacy`,
    type: 'article',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      description="How Learny Labs collects, protects, processes, and respects your personal, educational, blackboard, and diagnostic data."
      lastUpdated="August 29, 2026"
      activeTab="privacy"
    >
      {/* 1. Introduction */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>1. Introduction &amp; Operator Status</h2>
        <p className={styles.paragraph}>
          Learny Labs (&quot;we,&quot; &quot;us,&quot; or &quot;the Operator&quot;) is an independent educational business and platform operated by a sole proprietor and independent software creator based in Lebanon. It is not an incorporated enterprise or corporate entity. We take user privacy, personal data security, and student trust with the utmost seriousness.
        </p>
        <div className={styles.legalNotice}>
          <strong>Zero Found ation-Model Training Guarantee:</strong> We do not sell or monetize your study data. Furthermore, our third-party AI inference providers (Google Cloud / DeepSeek / Deepgram / Anthropic) do not train public artificial intelligence models on your submitted questions, whiteboard calculations, or uploaded syllabus PDFs.
        </div>
      </section>

      {/* 2. Information We Collect */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>2. Information We Collect</h2>
        <p className={styles.paragraph}>
          We collect only the minimum necessary data to deliver real-time Socratic voice tutoring, blackboard problem derivations, and diagnostic learning tools:
        </p>

        <h3 className={styles.subHeading}>A. Account &amp; Profile Data</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            {/* Original: <strong>Registration Information:</strong> Your name, email address, hashed password, account role (Student, Organization Admin, Super Admin), and optional grade level or subject preference. */}
            <strong>Registration Information:</strong> Your name, email address, and profile details provided during account creation.
          </li>
          <li className={styles.listItem}>
            <strong>Google OAuth 2.0:</strong> If you sign in via Google, we receive only your verified email, name, and profile picture directly from Google.
          </li>
        </ul>

        <h3 className={styles.subHeading}>B. Live Voice Audio &amp; Speech Recognition</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Real-Time Speech-to-Text (Deepgram Live):</strong> Live voice input is streamed securely over encrypted WebSockets to Deepgram&apos;s real-time Nova speech recognition API for instantaneous transcription. Audio is processed in transient memory for live speech-to-text inference only.
          </li>
          <li className={styles.listItem}>
            <strong>Zero Audio File Storage:</strong> No raw acoustic voice recordings, microphone audio streams, or voice snippets are ever stored, archived, or permanently saved on our servers.
          </li>
        </ul>

        <h3 className={styles.subHeading}>C. Smart Blackboard Notes &amp; Derivations</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Board Card State:</strong> Structured mathematical equations (LaTeX/KaTeX), step-by-step reasoning notes, and diagrams created during study sessions are saved to your project history.
          </li>
        </ul>

        <h3 className={styles.subHeading}>D. Uploaded Educational Documents</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>PDFs &amp; Syllabi:</strong> Documents you upload to your projects are stored in Cloudflare R2 distributed object storage with AES-256 server-side encryption.
          </li>
          <li className={styles.listItem}>
            <strong>Text OCR:</strong> Parsed mathematical text extracts are used exclusively to ground the AI tutor in your specific lecture notes.
          </li>
        </ul>

        <h3 className={styles.subHeading}>E. Diagnostic Learning Analytics</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Learning Curves &amp; Concept Mastery:</strong> Hesitation times before answering, topic accuracy percentages, and detected concept weaknesses to provide personalized pedagogical assistance.
          </li>
        </ul>

        <h3 className={styles.subHeading}>F. Daily Token Budget, Fair Usage &amp; Security Telemetry</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>1.5M Daily Token Accounting:</strong> To enforce the 1,500,000 token daily fair-use ceiling, we log daily input/output token counts per user account.
          </li>
          <li className={styles.listItem}>
            <strong>Fair Usage &amp; Interaction Velocity:</strong> We record conversational turn timestamps within sliding time windows and timer synchronization status strictly to distinguish real human learners from automated scripts, spam loops, or API abuse under our Fair Usage Policy. This telemetry is processed solely for platform security and is never sold, shared, or used for behavioral profiling.
          </li>
          <li className={styles.listItem}>
            <strong>Security Logs:</strong> IP address, browser user-agent, session timestamps, and cryptographic token blocklist hashes used to prevent token replay and unauthorized access.
          </li>
        </ul>
        <h3 className={styles.subHeading}>G. User Reviews &amp; Public Testimonials</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Testimonial Data:</strong> If you voluntarily submit a review, testimonial, rating, or feedback regarding Learny Labs, we collect your written comments, star rating, and associated profile information (such as your display name or first name, username, and profile picture/avatar).
          </li>
          <li className={styles.listItem}>
            <strong>Public Display:</strong> In accordance with our Terms of Use, submitted reviews and their accompanying profile attributes may be displayed publicly across the platform and website to help other students discover authentic learning experiences.
          </li>
        </ul>

        <h3 className={styles.subHeading}>H. Administrative Inspection &amp; Moderation Data</h3>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Safety &amp; Compliance Audit Logs:</strong> All session records—including live dialogue transcripts, whiteboard cards, uploaded lecture notes, and system telemetry—are accessible via administrative consoles by the Operator for anti-cheat verification, security incident response, technical troubleshooting, and student safety monitoring.
          </li>
        </ul>
      </section>

      {/* 3. How We Use Information */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>3. How We Use Your Information</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>Operating the real-time AI tutor, streaming voice synthesis, and rendering step-by-step blackboard notes.</li>
          <li className={styles.listItem}>Adapting explanation difficulty to match your diagnosed mastery level.</li>
          {/* <li className={styles.listItem}>Enabling organization administrators to manage student rosters and allocate team credits.</li> */}
          <li className={styles.listItem}>Managing credit balances and enforcing the 1.5M daily fair-use token quota.</li>
          <li className={styles.listItem}>Administrative oversight: Auditing session transcripts, whiteboard cards, and security logs to verify academic integrity, resolve technical anomalies, and maintain platform safety.</li>
          <li className={styles.listItem}>Public review showcases: Featuring user-submitted reviews, testimonials, ratings, student names, and profile pictures publicly across our website and application to showcase authentic learner feedback.</li>
          <li className={styles.listItem}>Enforcing our Fair Usage Policy by identifying rapid bot floods and automated script abuse to protect compute availability for all learners.</li>
          <li className={styles.listItem}>Protecting platform infrastructure against malicious bots, automated scraping, and DDoS attacks.</li>
        </ul>
      </section>

      {/* 4. Third-Party Subprocessors */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>4. Third-Party Subprocessors</h2>
        <p className={styles.paragraph}>
          We utilize trusted, enterprise cloud infrastructure:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Google Cloud / Gemini &amp; DeepSeek:</strong> Multimodal AI inference and large language model reasoning with zero data retention for model training.
          </li>
          <li className={styles.listItem}>
            <strong>Deepgram:</strong> Secure real-time WebSocket speech-to-text (STT) transcription processing with zero permanent audio retention.
          </li>
          <li className={styles.listItem}>
            <strong>Edge TTS &amp; Neural Piper:</strong> High-performance speech synthesis engines for voice responses.
          </li>
          <li className={styles.listItem}>
            <strong>Cloudflare:</strong> Edge CDN caching, DDoS protection, Web Application Firewall, and Cloudflare R2 encrypted document storage.
          </li>
        </ul>
      </section>

      {/* 5. Data Security & Cryptographic Protection */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>5. Cryptographic Security &amp; Data Protection</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Encryption in Transit:</strong> All web traffic and real-time Server-Sent Events (SSE) use TLS 1.3 encryption.
          </li>
          <li className={styles.listItem}>
            <strong>Encryption at Rest:</strong> Database records and uploaded PDF documents are encrypted using AES-256.
          </li>
          <li className={styles.listItem}>
            <strong>Token Rotation &amp; Blocklist:</strong> On logout or refresh, authentication tokens are hashed with SHA-256 and stored in an immutable blocklist table with a 30-second concurrency grace window to prevent session hijacking.
          </li>
        </ul>
      </section>

      {/* 6. Your Rights */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>6. Your Privacy Rights</h2>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Access &amp; Data Portability (GDPR Art. 15 &amp; 20):</strong> You can inspect and export your session transcripts (PDF/TXT/JSON/MD), MCQ quizzes (PDF worksheets), diagrams, and study notes at any time.
          </li>
          <li className={styles.listItem}>
            <strong>Correction &amp; Erasure / &quot;Right to be Forgotten&quot; (GDPR Art. 16 &amp; 17):</strong> You can update your profile information or permanently delete your account, session records, and uploaded files instantly via your in-app User Settings modal, or by contacting <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a>.
          </li>
          <li className={styles.listItem}>
            <strong>Review Removal &amp; Anonymization:</strong> If you have previously submitted a review featuring your name or profile picture and wish to remove or anonymize it from public displays, you can email your request to <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a>, and we will promptly unpublish or anonymize the attribution.
          </li>
        </ul>
      </section>

      {/* 7. Cookies */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>7. Cookies, Consent &amp; Local Storage</h2>
        <p className={styles.paragraph}>
          We use cookies and local storage mechanisms to deliver a secure, seamless classroom experience. You can manage your preferences at any time via our Cookie &amp; Privacy Choices banner:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.listItem}>
            <strong>Strictly Necessary Cookies:</strong> Secure <code>HttpOnly</code>, <code>SameSite=Strict</code> authentication tokens to keep your session logged in and protect against Cross-Site Request Forgery (CSRF). These are essential for platform functionality.
          </li>
          <li className={styles.listItem}>
            <strong>Preferences &amp; Classroom State (Local Storage):</strong> Used to store your active language selection, microphone standby preferences, feedback prompt settings, and whiteboard tools (pen stroke width, drawing colors, and sound settings) directly on your device.
          </li>
          <li className={styles.listItem}>
            <strong>Optional Analytics:</strong> With your explicit consent via our cookie banner, we may use privacy-respecting analytics to measure learning progress and improve our interactive tools. You can accept, customize, or decline optional analytics at any time.
          </li>
        </ul>
      </section>

      {/* 8. Contact */}
      <section className={styles.legalSection}>
        <h2 className={styles.sectionHeading}>8. Contact Us</h2>
        <p className={styles.paragraph}>
          For privacy inquiries, data deletion requests, or questions:
        </p>
        <p className={styles.paragraph}>
          <strong>Learny Labs (Independent Business Operator)</strong><br />
          Email: <a href={`mailto:${SUPPORT_EMAIL}`} className={styles.link}>{SUPPORT_EMAIL}</a><br />
          Location: Lebanon
        </p>
      </section>
    </LegalLayout>
  );
}
