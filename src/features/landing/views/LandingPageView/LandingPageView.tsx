import { LandingNavbar } from '../../components/LandingNavbar/LandingNavbar';
import { LandingHero } from '../../components/LandingHero/LandingHero';
import { FAQSection } from '../../components/FAQSection/FAQSection';
import { LandingFooter } from '../../components/LandingFooter/LandingFooter';
import { HowItWorksSection, FeaturesSection, ComparisonSection, FinalCTA } from '../../components/RedesignSections/RedesignSections';
import { LazyPricingSection } from '../../components/LazyPricingSection/LazyPricingSection';
import { LandingAnalytics } from '../../components/LandingAnalytics';
import styles from './LandingPageView.module.css';
export function LandingPageView() {
  return <div className={styles.pageContainer}>
    <LandingAnalytics />
    <LandingNavbar />
    <main className={styles.mainContent}>
      <LandingHero /><HowItWorksSection /><FeaturesSection /><ComparisonSection /><LazyPricingSection /><FAQSection /><FinalCTA />
    </main>
    <LandingFooter />
  </div>;
}
