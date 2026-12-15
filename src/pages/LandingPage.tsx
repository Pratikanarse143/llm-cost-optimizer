import { motion } from 'framer-motion';
import { HeroSection } from '../components/landing/HeroSection';
import { ProvidersSection } from '../components/landing/ProvidersSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { FaqSection } from '../components/landing/FaqSection';

export function LandingPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <HeroSection />
      <ProvidersSection />
      <FeaturesSection />
      <HowItWorksSection />
      <FaqSection />
    </motion.div>
  );
}
