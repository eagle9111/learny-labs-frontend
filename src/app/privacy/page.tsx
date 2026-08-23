'use client';

import React from 'react';
import { LegalLayout } from '@/core/shared/components/LegalLayout/LegalLayout';
import styles from '@/core/shared/components/LegalLayout/LegalLayout.module.css';

const TOC = [
  { id: 'summary', title: 'Executive Summary', badge: 'Overview' },
  { id: 'student-privacy', title: '1. Student & Minor Privacy (COPPA & FERPA)', badge: 'Crucial' },
  { id: 'data-collected', title: '2. Information We Collect' },
  { id: 'ai-processing', title: '3. AI Models & Voice Processing', badge: 'AI Ethics' },
  { id: 'how-we-use-data', title: '4. How We Use Information' },
  { id: 'data-storage', title: '5. Storage, R2 Assets & Retention' },
  { id: 'third-parties', title: '6. Subprocessors & Third Parties' },
  { id: 'user-rights', title: '7. Global Privacy Rights (GDPR & CCPA)' },
  { id: 'security-standards', title: '8. Security & Cryptography' },
  { id: 'cookies-sessions', title: '9. Cookies & Session Management' },
  { id: 'contact', title: '10. Contact & Data Protection Officer' },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      description="Learn how Learny Labs collects, processes, protects, and governs personal, educational, blackboard, audio, and AI interaction data across our entire ecosystem."
      lastUpdated="August 23, 2026"
      version="3.2.0"
      activeTab="privacy"
      tableOfContents={TOC}
    >
      {/* Executive Callout */}
      <section id="summary" className={styles.calloutBox}>
        <div className={styles.calloutTitle}>
          🛡️ Privacy Promise & AI Training Guarantee
        </div>
        <p className={styles.calloutText}>
          Learny Labs is engineered with a strict <strong>Zero-AI-Training Guarantee</strong>. 
          Your whiteboard drawings, audio voice streams, tutor prompts, student solutions, 
          and uploaded instructional documents are never sold, rented, or utilized to train public artificial 
          intelligence foundation models. We adhere to the highest international student data safety standards.
        </p>
      </section>

      {/* Section 1 */}
      <section id="student-privacy" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>1</div>
          <h2 className={styles.sectionHeading}>Student & Minor Privacy (COPPA & FERPA Compliance)</h2>
        </div>
        <p className={styles.paragraph}>
          Because Learny Labs is widely deployed in primary, secondary, higher education, and tutoring contexts, 
          we maintain strict compliance with global educational privacy regulations, including the 
          <strong> United States Family Educational Rights and Privacy Act (FERPA)</strong> and the 
          <strong> Children&apos;s Online Privacy Protection Act (COPPA)</strong>.
        </p>

        <h3 className={styles.subHeading}>A. Compliance with FERPA</h3>
        <p className={styles.paragraph}>
          When an educational institution, school district, university, or educational organization licenses 
          Learny Labs, we operate as a &quot;School Official&quot; under 34 CFR § 99.31(a)(1)(i) with legitimate educational 
          interests. Learny Labs remains under the direct control of the institutional administrator regarding 
          the maintenance and handling of education records.
        </p>

        <h3 className={styles.subHeading}>B. Compliance with COPPA & Minor Learners (Under 13 / 16)</h3>
        <p className={styles.paragraph}>
          We do not knowingly collect personal information directly from children under the age of 13 without 
          verifiable parental consent or institutional authorization provided by the participating school. 
          Student accounts configured under institutional agreements contain restricted telemetry and are 
          exempt from behavioral analytics or marketing trackers.
        </p>

        <div className={styles.cardGrid}>
          <div className={styles.infoCard}>
            <div className={styles.infoCardTitle}>No Student Profiling</div>
            <div className={styles.infoCardText}>
              Student interactions are never synthesized to create commercial behavioral profiles or targeted advertising segments.
            </div>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.infoCardTitle}>Institutional Control</div>
            <div className={styles.infoCardText}>
              School administrators can request full export or immediate cryptographic purging of student records at any time.
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 */}
      <section id="data-collected" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>2</div>
          <h2 className={styles.sectionHeading}>Information We Collect Across the Ecosystem</h2>
        </div>
        <p className={styles.paragraph}>
          To power our real-time smart blackboard, AI tutor, voice feedback, and institutional management system, 
          we collect specific categories of data depending on how you interact with the platform:
        </p>

        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>
            <strong>Account & Authentication Information:</strong> Full name, email address, profile avatar, 
            and unique identifier provided via Google OAuth 2.0 or Organization SSO.
          </li>
          <li className={styles.bulletItem}>
            <strong>Smart Blackboard & Canvas Vectors:</strong> Vector coordinates, pen strokes, geometric annotations, 
            mathematical expressions (LaTeX/KaTeX), formula inputs, and classroom whiteboard snapshots.
          </li>
          <li className={styles.bulletItem}>
            <strong>Audio & Voice Streams:</strong> Real-time audio chunks sent during interactive tutoring sessions 
            for live speech-to-text (STT) transcription and automated tutor conversational reasoning.
          </li>
          <li className={styles.bulletItem}>
            <strong>Uploaded Educational Assets:</strong> PDFs, textbook snapshots, diagrams, problem sets, and 
            organization logos uploaded to our Cloudflare R2 secure object storage.
          </li>
          <li className={styles.bulletItem}>
            <strong>Organization & Institutional Metadata:</strong> Organization slug, domain name, billing contact, 
            seat allocations, teacher-student groupings, and administrative audit logs.
          </li>
          <li className={styles.bulletItem}>
            <strong>Security & Telemetry Audit Logs:</strong> IP address, browser user-agent, operating system, 
            cryptographic token hashes, session timestamps, and authentication audit logs for unauthorized intrusion defense.
          </li>
        </ul>
      </section>

      {/* Section 3 */}
      <section id="ai-processing" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>3</div>
          <h2 className={styles.sectionHeading}>AI Models & Real-Time Voice Processing Governance</h2>
        </div>
        <p className={styles.paragraph}>
          Learny Labs utilizes state-of-the-art multimodal artificial intelligence models (such as Google Gemini, 
          OpenAI, Anthropic Claude, Whisper, and ElevenLabs speech synthesis engines) to provide instantaneous pedagogical 
          explanations, step-by-step math breakdowns, and verbal dialogue.
        </p>

        <div className={styles.tableContainer}>
          <table className={styles.legalTable}>
            <thead>
              <tr>
                <th>Data Pipeline</th>
                <th>AI Functionality</th>
                <th>Retention & Privacy Guarantee</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Voice Streams</strong></td>
                <td>Speech-to-Text & Conversational Voice Output</td>
                <td>Processed ephemerally in volatile memory. Audio buffers are discarded post-synthesis.</td>
              </tr>
              <tr>
                <td><strong>Board Coordinates</strong></td>
                <td>Diagram Understanding & Formula Evaluation</td>
                <td>Parsed strictly for immediate pedagogical guidance. Never retained in public model training sets.</td>
              </tr>
              <tr>
                <td><strong>Uploaded Documents</strong></td>
                <td>Document Question-Answering & OCR</td>
                <td>Encrypted via AES-256 in isolated tenant buckets on Cloudflare R2 storage.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className={styles.paragraph}>
          All third-party AI inference endpoints are governed by enterprise zero-data-retention (ZDR) and 
          non-training Data Processing Addenda (DPAs). Your intellectual property and private study materials 
          remain yours alone.
        </p>
      </section>

      {/* Section 4 */}
      <section id="how-we-use-data" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>4</div>
          <h2 className={styles.sectionHeading}>How We Use Your Information</h2>
        </div>
        <p className={styles.paragraph}>
          We process personal data strictly under lawful bases, including contractual necessity, compliance with 
          legal duties, and legitimate educational interests:
        </p>

        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>
            <strong>Service Delivery:</strong> Facilitating live interactive whiteboard sessions, AI tutoring queries, 
            audio synthesis, and automatic step correction.
          </li>
          <li className={styles.bulletItem}>
            <strong>Project & Workspace Persistence:</strong> Storing your projects, canvas snapshots, session notes, 
            and study decks for future review.
          </li>
          <li className={styles.bulletItem}>
            <strong>Platform Integrity & Defense:</strong> Analyzing security audit logs, monitoring API rate limits, 
            detecting token replay attacks, and preventing unauthorized account takeover.
          </li>
          <li className={styles.bulletItem}>
            <strong>Institutional Governance:</strong> Providing authorized organization administrators with 
            aggregate usage insights, seat provisioning, and compliance oversight.
          </li>
        </ul>
      </section>

      {/* Section 5 */}
      <section id="data-storage" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>5</div>
          <h2 className={styles.sectionHeading}>Data Storage, Cloudflare R2 Assets & Retention Policies</h2>
        </div>
        <p className={styles.paragraph}>
          Learny Labs leverages enterprise-grade cloud infrastructure. All uploaded binary media, avatars, blackboard 
          snapshots, and institutional assets are stored in high-performance, geographically distributed 
          <strong> Cloudflare R2 object storage</strong> with AES-256 encryption at rest.
        </p>
        <p className={styles.paragraph}>
          <strong>Retention Timelines:</strong>
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>
            <strong>Active Account Data:</strong> Retained for the lifetime of your active account or until deletion is requested.
          </li>
          <li className={styles.bulletItem}>
            <strong>Security Audit Logs:</strong> Maintained for a rolling period of 90 days for forensic integrity and threat mitigation, then automatically overwritten.
          </li>
          <li className={styles.bulletItem}>
            <strong>Revoked Authentication Tokens:</strong> Stored as cryptographic SHA-256 hashes in our token blocklist until token expiration, after which they are permanently expunged.
          </li>
        </ul>
      </section>

      {/* Section 6 */}
      <section id="third-parties" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>6</div>
          <h2 className={styles.sectionHeading}>Subprocessors & Third-Party Service Providers</h2>
        </div>
        <p className={styles.paragraph}>
          We contract only with vetted subprocessors who demonstrate adherence to SOC 2 Type II, ISO 27001, and 
          comprehensive GDPR compliance standards:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}><strong>Google Cloud Platform & Google OAuth:</strong> Identity authentication and primary secure computing infrastructure.</li>
          <li className={styles.bulletItem}><strong>Cloudflare:</strong> DDoS protection, edge caching, web application firewall (WAF), and R2 distributed object storage.</li>
          <li className={styles.bulletItem}><strong>AI Model Providers (e.g., Google Vertex AI, Anthropic, OpenAI):</strong> Real-time inference APIs with explicit zero-retention agreements.</li>
        </ul>
      </section>

      {/* Section 7 */}
      <section id="user-rights" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>7</div>
          <h2 className={styles.sectionHeading}>Global Privacy Rights (GDPR, UK GDPR, CCPA/CPRA)</h2>
        </div>
        <p className={styles.paragraph}>
          Regardless of your geographic location, Learny Labs extends comprehensive data sovereignty controls to all users:
        </p>

        <div className={styles.cardGrid}>
          <div className={styles.infoCard}>
            <div className={styles.infoCardTitle}>Right to Access & Portability</div>
            <div className={styles.infoCardText}>Request an export of all your canvas history, profile data, and project files in structured JSON/PDF format.</div>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.infoCardTitle}>Right to Erasure (&quot;Be Forgotten&quot;)</div>
            <div className={styles.infoCardText}>Instruct us to permanently delete your account, personal data, and R2 uploaded assets from all databases.</div>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.infoCardTitle}>Right to Rectification</div>
            <div className={styles.infoCardText}>Correct inaccurate profile information, organization associations, or email records directly in your settings.</div>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.infoCardTitle}>CCPA / CPRA Notice</div>
            <div className={styles.infoCardText}>We do not sell personal data, nor do we share it for cross-context behavioral advertising.</div>
          </div>
        </div>
      </section>

      {/* Section 8 */}
      <section id="security-standards" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>8</div>
          <h2 className={styles.sectionHeading}>Security Architecture & Cryptographic Standards</h2>
        </div>
        <p className={styles.paragraph}>
          Security is an integral part of the Learny Labs codebase. We enforce end-to-end defense-in-depth measures:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}><strong>Transport Layer Security:</strong> All API and WebSocket communications are encrypted using TLS 1.3.</li>
          <li className={styles.bulletItem}><strong>Data Isolation:</strong> Organization tenants are logically segregated with row-level security and strict foreign key isolation.</li>
          <li className={styles.bulletItem}><strong>Token Blocklisting:</strong> When you log out, refresh tokens are cryptographically hashed using SHA-256 and stored in an immutable blocklist to prevent replay attacks.</li>
          <li className={styles.bulletItem}><strong>Rate Limiting & Threat Shielding:</strong> Strict per-endpoint rate limits mitigate brute-force attempts and denial-of-service vectors.</li>
        </ul>
      </section>

      {/* Section 9 */}
      <section id="cookies-sessions" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>9</div>
          <h2 className={styles.sectionHeading}>Cookies & Session Management</h2>
        </div>
        <p className={styles.paragraph}>
          Learny Labs uses strictly necessary authentication cookies. We do not use third-party tracking, advertising, 
          or behavioral cookies.
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>
            <strong>access_token & refresh_token:</strong> Stored securely with <code>HttpOnly</code>, <code>SameSite=Strict</code>, 
            and <code>Secure</code> flags to maintain your logged-in state without exposure to client-side scripts.
          </li>
          <li className={styles.bulletItem}>
            <strong>User Preferences:</strong> Stored locally in your browser storage to remember your blackboard pen thickness, color palette, and audio device preferences.
          </li>
        </ul>
      </section>

      {/* Section 10 */}
      <section id="contact" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>10</div>
          <h2 className={styles.sectionHeading}>Contact Information & Data Protection Officer</h2>
        </div>
        <p className={styles.paragraph}>
          If you have questions, inquiries regarding FERPA/COPPA compliance, or wish to exercise any of your data rights, 
          please contact our dedicated Data Protection team:
        </p>
        <div className={styles.infoCard}>
          <div className={styles.infoCardTitle}>Learny Labs Legal & Privacy Operations</div>
          <div className={styles.infoCardText}>
            Email: <a href="mailto:privacy@learnylabs.com" className={styles.contactLink}>privacy@learnylabs.com</a><br />
            Institutional Support: <a href="mailto:legal@learnylabs.com" className={styles.contactLink}>legal@learnylabs.com</a><br />
            Data Protection Inquiries: Learny Labs Inc., Attention: Privacy Officer
          </div>
        </div>
      </section>
    </LegalLayout>
  );
}
