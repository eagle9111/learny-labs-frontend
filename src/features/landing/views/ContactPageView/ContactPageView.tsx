import { LandingNavbar } from '../../components/LandingNavbar/LandingNavbar';
import { LandingFooter } from '../../components/LandingFooter/LandingFooter';
import { FooterContactForm } from '../../components/FooterContactForm/FooterContactForm';
import styles from './ContactPageView.module.css';
export function ContactPageView() {
  return <div className={styles.pageContainer}><LandingNavbar /><main className={styles.mainContent}>
    <div className={styles.copy}><h1>Contact us</h1><p>Have a question about Learny Labs?<br />Send us a message and we’ll help.</p></div><div className={styles.form}><FooterContactForm /></div>
  </main><LandingFooter /></div>;
}
