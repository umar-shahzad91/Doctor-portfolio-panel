import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import HospitalScheduleBanner from '../components/HospitalScheduleBanner';
import AboutUs from '../components/AboutUs';
import AreasOfExpertise from '../components/AreasOfExpertise';
import EducationCertifications from '../components/EducationCertifications';
import StatsCounters from '../components/StatsCounters';
import Reviews from '../components/Reviews';
import FaqSection from '../components/FaqSection';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <HospitalScheduleBanner />
      <AboutUs />
      <AreasOfExpertise />
      <EducationCertifications />
      <StatsCounters />
      <Reviews />
      <FaqSection />
      <Contact />
      <Footer />
      <WhatsAppButton />
    </main>
  );
}
