import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PremiumHero from '../components/home/PremiumHero';
import TrustedBrands from '../components/home/TrustedBrands';
import FeaturedServices from '../components/home/FeaturedServices';
import WhyChoose from '../components/home/WhyChoose';
import FeaturedProjects from '../components/home/FeaturedProjects';
import SuccessMetrics from '../components/home/SuccessMetrics';
import CaseStudiesEvents from '../components/home/CaseStudiesEvents';
import BlogPreview from '../components/home/BlogPreview';
import TestimonialSlider from '../components/home/TestimonialSlider';
import FAQAccordion from '../components/home/FAQAccordion';
import CareerBanner from '../components/home/CareerBanner';
import ConsultationForm from '../components/home/ConsultationForm';
import NewsletterBanner from '../components/home/NewsletterBanner';

export default function HomePage() {
  const navigate = useNavigate();

  // Legacy hash links from older CTAs
  useEffect(() => {
    if (window.location.hash === '#consultation') {
      navigate('/consultation', { replace: true });
    }
  }, [navigate]);

  return (
    <>
      <PremiumHero />
      <TrustedBrands />
      <FeaturedServices />
      <WhyChoose />
      <FeaturedProjects />
      <SuccessMetrics />
      <CaseStudiesEvents />
      <BlogPreview />
      <TestimonialSlider />
      <FAQAccordion />
      <CareerBanner />
      <ConsultationForm />
      <NewsletterBanner />
    </>
  );
}
