'use client';

import React from 'react';
import { LegalLayout } from '@/core/shared/components/LegalLayout/LegalLayout';
import styles from '@/core/shared/components/LegalLayout/LegalLayout.module.css';

const TOC = [
  { id: 'agreement-scope', title: '1. Agreement & Eligibility', badge: 'Binding' },
  { id: 'educational-use', title: '2. Educational & Org Workspaces' },
  { id: 'acceptable-use', title: '3. Acceptable Use & Academic Integrity', badge: 'Rules' },
  { id: 'ai-disclaimer', title: '4. AI Tutoring & Machine Output Disclaimer' },
  { id: 'intellectual-property', title: '5. Intellectual Property & User Ownership' },
  { id: 'collaboration-voice', title: '6. Canvas, Audio & Voice Sessions' },
  { id: 'billing-quotas', title: '7. Subscriptions, Quotas & Billing' },
  { id: 'security-termination', title: '8. Security & Account Termination' },
  { id: 'dmca-copyright', title: '9. DMCA & Copyright Policy' },
  { id: 'liability-warranties', title: '10. Warranties & Liability Limitation' },
  { id: 'dispute-resolution', title: '11. Governing Law & Arbitration' },
  { id: 'contact', title: '12. Contact & Notices' },
];

export default function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Service"
      description="The official terms, operational rules, user conduct standards, and binding legal agreement governing the use of Learny Labs smart blackboard, AI tutoring platform, and institutional services."
      lastUpdated="August 23, 2026"
      version="3.2.0"
      activeTab="terms"
      tableOfContents={TOC}
    >
      {/* Callout */}
      <section className={styles.calloutBox}>
        <div className={styles.calloutTitle}>
          ⚖️ Quick Summary for Students, Teachers & Organizations
        </div>
        <p className={styles.calloutText}>
          By accessing or using Learny Labs, you agree to these Terms. You retain complete ownership of your study 
          materials and whiteboard diagrams. Learny Labs provides AI-assisted pedagogical tutoring tools designed to 
          support—not replace—academic rigor and ethical learning.
        </p>
      </section>

      {/* Section 1 */}
      <section id="agreement-scope" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>1</div>
          <h2 className={styles.sectionHeading}>Agreement to Terms & Eligibility</h2>
        </div>
        <p className={styles.paragraph}>
          These Terms of Service (&quot;Terms&quot;) constitute a legally binding agreement between you (whether individually 
          as a student, educator, or on behalf of an educational institution, organization, or enterprise entity) 
          and <strong>Learny Labs Inc.</strong> (&quot;Learny Labs&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
        </p>
        <p className={styles.paragraph}>
          <strong>Eligibility Requirements:</strong>
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>
            You must be at least 13 years of age (or 16 in certain jurisdictions such as the European Union) to create 
            an independent personal account.
          </li>
          <li className={styles.bulletItem}>
            If you are under the age of majority, you represent that your parent, legal guardian, or educational 
            institution has reviewed and agreed to these Terms on your behalf.
          </li>
          <li className={styles.bulletItem}>
            If you register an Organization or Enterprise account, you represent and warrant that you have full legal 
            authority to bind your institution to these Terms.
          </li>
        </ul>
      </section>

      {/* Section 2 */}
      <section id="educational-use" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>2</div>
          <h2 className={styles.sectionHeading}>Educational & Organization Workspaces</h2>
        </div>
        <p className={styles.paragraph}>
          Educational institutions, tutoring centers, and universities may provision Organization Workspaces. 
          The designated Workspace Administrator holds the authority to manage seat licensing, access permissions, 
          review audit logs, and configure data governance policies for enrolled student and faculty members.
        </p>
        <p className={styles.paragraph}>
          Institutional administrators agree to ensure all authorized users within their domain comply with these 
          Terms and applicable local educational standards.
        </p>
      </section>

      {/* Section 3 */}
      <section id="acceptable-use" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>3</div>
          <h2 className={styles.sectionHeading}>Acceptable Use Policy & Academic Integrity</h2>
        </div>
        <p className={styles.paragraph}>
          Learny Labs is built to foster genuine conceptual mastery. You agree not to misuse the platform. 
          Strictly prohibited activities include:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>
            <strong>Academic Dishonesty:</strong> Using the AI tutor to execute automated cheating, illicitly bypass 
            proctored exams, or generate unauthorized submissions in violation of your school&apos;s Honor Code.
          </li>
          <li className={styles.bulletItem}>
            <strong>Platform Exploitation & Abuse:</strong> Reverse engineering, decompiling, scraping, rate-limit dodging, 
            or extracting the underlying AI model prompts, blackboard algorithms, or proprietary codebase.
          </li>
          <li className={styles.bulletItem}>
            <strong>Security Infiltration:</strong> Attempting SQL injection, cross-site scripting (XSS), token replay 
            attacks, or probing platform vulnerabilities without prior written authorization under a responsible disclosure agreement.
          </li>
          <li className={styles.bulletItem}>
            <strong>Unlawful or Toxic Content:</strong> Uploading, drawing, or transmitting abusive, defamatory, harassing, 
            sexually explicit, or copyright-infringing materials onto shared blackboard canvases.
          </li>
        </ul>
      </section>

      {/* Section 4 */}
      <section id="ai-disclaimer" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>4</div>
          <h2 className={styles.sectionHeading}>AI Tutoring & Automated Machine Output Disclaimer</h2>
        </div>
        <p className={styles.paragraph}>
          Learny Labs utilizes artificial intelligence models to deliver dynamic step-by-step tutoring, speech synthesis, 
          and mathematical problem-solving guidance.
        </p>
        <div className={styles.cardGrid}>
          <div className={styles.infoCard}>
            <div className={styles.infoCardTitle}>Assistive Technology</div>
            <div className={styles.infoCardText}>
              AI tutor outputs are generated probabilistically for instructional assistance. They do not constitute human professional advice, official grading, or accredited educational certification.
            </div>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.infoCardTitle}>User Verification Responsibility</div>
            <div className={styles.infoCardText}>
              Learners are encouraged to critically verify formulas, factual historical claims, and code snippets against standard textbooks and qualified instructors.
            </div>
          </div>
        </div>
      </section>

      {/* Section 5 */}
      <section id="intellectual-property" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>5</div>
          <h2 className={styles.sectionHeading}>Intellectual Property Rights & User Content Ownership</h2>
        </div>
        <h3 className={styles.subHeading}>A. Your Content Remains Yours</h3>
        <p className={styles.paragraph}>
          You and your educational institution retain 100% full ownership of all sketches, diagrams, uploaded PDFs, 
          audio questions, lesson plans, and blackboard notes created or uploaded to Learny Labs (&quot;User Content&quot;). 
          You grant Learny Labs only the strictly necessary, non-exclusive license to host, render, and process your content 
          solely for the purpose of operating the services for you.
        </p>
        <h3 className={styles.subHeading}>B. Learny Labs Platform IP</h3>
        <p className={styles.paragraph}>
          The Learny Labs software, user interface, brand assets, vector canvas engine, audio orchestration pipeline, 
          logos, and documentation are the exclusive intellectual property of Learny Labs Inc. and its licensors.
        </p>
      </section>

      {/* Section 6 */}
      <section id="collaboration-voice" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>6</div>
          <h2 className={styles.sectionHeading}>Canvas, Audio & Real-Time Voice Sessions</h2>
        </div>
        <p className={styles.paragraph}>
          When participating in real-time blackboard sessions:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>
            <strong>Audio Permissions:</strong> Enabling microphone access grants the platform permission to process 
            live voice streams for speech-to-text conversion and pedagogical conversational response generation.
          </li>
          <li className={styles.bulletItem}>
            <strong>Multi-User Whiteboards:</strong> When collaborating in an organization classroom, your canvas 
            annotations and voice transmissions may be visible and audible to other authorized participants in that room.
          </li>
        </ul>
      </section>

      {/* Section 7 */}
      <section id="billing-quotas" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>7</div>
          <h2 className={styles.sectionHeading}>Subscriptions, AI Quotas & Billing Terms</h2>
        </div>
        <p className={styles.paragraph}>
          Learny Labs provides free individual tiers as well as premium paid subscriptions and institutional seat plans:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>
            <strong>Usage Quotas:</strong> Certain plans include monthly AI compute credits or session limits. 
            Exceeding limits may throttle response speed until the next billing rollover or upgrade.
          </li>
          <li className={styles.bulletItem}>
            <strong>Billing Cycles:</strong> Paid plans are billed on a recurring monthly or annual basis. 
            You may cancel at any time via your account dashboard; cancellations take effect at the conclusion of the current prepaid billing period.
          </li>
          <li className={styles.bulletItem}>
            <strong>Refunds:</strong> Subscription fees are non-refundable except where required by applicable statutory consumer protection law.
          </li>
        </ul>
      </section>

      {/* Section 8 */}
      <section id="security-termination" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>8</div>
          <h2 className={styles.sectionHeading}>Security Auditing, Account Suspension & Token Revocation</h2>
        </div>
        <p className={styles.paragraph}>
          We maintain an automated <strong>Security Audit Log</strong> system. We reserve the right to immediately 
          suspend, terminate, or revoke authentication tokens for any user or organization found:
        </p>
        <ul className={styles.bulletList}>
          <li className={styles.bulletItem}>Engaging in credential stuffing, unauthorized API automation, or token forgery.</li>
          <li className={styles.bulletItem}>Repeatedly breaching our Academic Integrity or Acceptable Use policies.</li>
          <li className={styles.bulletItem}>Attempting to disrupt infrastructure availability for other learners.</li>
        </ul>
      </section>

      {/* Section 9 */}
      <section id="dmca-copyright" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>9</div>
          <h2 className={styles.sectionHeading}>DMCA & Copyright Infringement Policy</h2>
        </div>
        <p className={styles.paragraph}>
          Learny Labs respects the intellectual property rights of creators. If you believe any instructional material 
          or blackboard document hosted on our platform infringes your copyright under the Digital Millennium Copyright Act (17 U.S.C. § 512), 
          please send a written notice to our designated Copyright Agent:
        </p>
        <div className={styles.infoCard}>
          <div className={styles.infoCardTitle}>DMCA Designated Agent</div>
          <div className={styles.infoCardText}>
            Learny Labs Inc. Attention: Legal Copyright Department<br />
            Email: <a href="mailto:dmca@learnylabs.com" className={styles.contactLink}>dmca@learnylabs.com</a><br />
            Please include proof of copyright ownership, identification of the infringing asset URL, and your physical/electronic signature.
          </div>
        </div>
      </section>

      {/* Section 10 */}
      <section id="liability-warranties" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>10</div>
          <h2 className={styles.sectionHeading}>Disclaimers of Warranties & Limitation of Liability</h2>
        </div>
        <p className={styles.paragraph}>
          TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, LEARNY LABS AND ITS SERVICES ARE PROVIDED &quot;AS IS&quot; 
          AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE, 
          INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
        </p>
        <p className={styles.paragraph}>
          IN NO EVENT SHALL LEARNY LABS INC., ITS DIRECTORS, EMPLOYEES, OR SUPPLIERS BE LIABLE FOR ANY INDIRECT, 
          PUNITIVE, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR EXEMPLARY DAMAGES (INCLUDING LOSS OF PROFITS, DATA, OR ACADEMIC RECORD) 
          ARISING OUT OF OR RELATING TO THE USE OF THE PLATFORM. OUR TOTAL AGGREGATE LIABILITY SHALL NOT EXCEED THE GREATER 
          OF ONE HUNDRED US DOLLARS ($100) OR THE TOTAL AMOUNT PAID BY YOU TO LEARNY LABS IN THE PRECEDING TWELVE (12) MONTHS.
        </p>
      </section>

      {/* Section 11 */}
      <section id="dispute-resolution" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>11</div>
          <h2 className={styles.sectionHeading}>Governing Law, Dispute Resolution & Binding Arbitration</h2>
        </div>
        <p className={styles.paragraph}>
          These Terms are governed by and construed in accordance with the laws of the State of Delaware, United States, 
          without regard to conflict of law principles. Any dispute or claim arising out of or in connection with these 
          Terms shall be resolved through confidential, binding individual arbitration administered by the American Arbitration 
          Association (AAA). You agree to waive any right to participate in a class action lawsuit or class-wide arbitration.
        </p>
      </section>

      {/* Section 12 */}
      <section id="contact" className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionNumber}>12</div>
          <h2 className={styles.sectionHeading}>Contact & Official Legal Notices</h2>
        </div>
        <p className={styles.paragraph}>
          For legal inquiries, contractual agreements, or institutional enterprise licensing inquiries:
        </p>
        <div className={styles.infoCard}>
          <div className={styles.infoCardTitle}>Learny Labs Legal Operations</div>
          <div className={styles.infoCardText}>
            General Legal: <a href="mailto:legal@learnylabs.com" className={styles.contactLink}>legal@learnylabs.com</a><br />
            Institutional Inquiries: <a href="mailto:support@learnylabs.com" className={styles.contactLink}>support@learnylabs.com</a><br />
            Learny Labs Inc. Legal Department
          </div>
        </div>
      </section>
    </LegalLayout>
  );
}
