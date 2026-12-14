import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import SettingsRoute from './components/SettingsRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import {
  AboutOverviewPage,
  AboutCompanyInfoPage,
  AboutLeadershipTeamPage,
  AboutMentorDetailPage,
  AboutCompanyLeadershipPage,
  AboutExecutiveDetailPage,
  AboutBoardOfDirectorsPage,
  AboutAwardsPage,
  AboutAwardDetailPage,
  AboutPartnersPage,
  AboutPartnerDetailPage,
} from './pages/AboutSubPages';
import { AboutAppZFamilyPage, AboutAppZFamilyTeamPage } from './pages/AboutAppZFamilyPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailsPage from './pages/ServiceDetailsPage';
import { ProductsPage, ProductDetailPage, PortfolioPage, PortfolioDetailPage } from './pages/ProductsPortfolioPage';
import { TeamPage, TeamDetailPage, FounderPage } from './pages/TeamCaseStudyPage';
import { CaseStudiesPage } from './pages/CaseStudiesPage';
import { CaseStudyDetailPage } from './pages/CaseStudyDetailPage';
import { EventsPage, EventDetailPage, BlogPage, BlogDetailPage } from './pages/EventsBlogPage';
import { AsrPage, AsrDetailPage } from './pages/AsrPage';
import { CareersPage, CareerDetailPage, ContactPage, ProjectEnquiryPage, QuotationPage } from './pages/CareersContactPage';
import ConsultationPage from './pages/ConsultationPage';
import { StartupPage, StartupDetailPage } from './pages/StartupPage';
import LegalPage from './pages/LegalPage';

import AdminLogin from './admin/AdminLogin';
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import {
  AdminServices, AdminProducts, AdminCaseStudies, AdminTeam,
  AdminEvents, AdminBlogs, AdminTestimonials, AdminJobs,
  AdminJobApplications, AdminEnquiries, AdminQuotations,
  AdminConsultations, AdminConsultants, AdminSettings,
} from './admin/AdminPages';
import AdminProductRequests from './admin/AdminProductRequests';
import AdminFaqs from './admin/AdminFaqs';
import AdminEmployeeTestimonials from './admin/AdminEmployeeTestimonials';
import AdminNewsletter from './admin/AdminNewsletter';
import AdminDirectors from './admin/AdminDirectors';
import AdminAwards from './admin/AdminAwards';
import AdminPartners from './admin/AdminPartners';
import AdminAsr from './admin/AdminAsr';
import AdminStartups from './admin/AdminStartups';
import AdminLegalPages from './admin/AdminLegalPages';
import AdminManagers from './admin/AdminManagers';
import AdminAccountSecurity from './admin/AdminAccountSecurity';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = error?.response?.status;
        if (status === 429 || status === 401 || status === 403 || status === 404) return false;
        return failureCount < 1;
      },
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="about" element={<AboutPage />}>
                  <Route index element={<Navigate to="overview" replace />} />
                  <Route path="overview" element={<AboutOverviewPage />} />
                  <Route path="company-info" element={<AboutCompanyInfoPage />} />
                  <Route path="company-leadership" element={<AboutCompanyLeadershipPage />} />
                  <Route path="company-leadership/:slug" element={<AboutExecutiveDetailPage />} />
                  <Route path="leadership-team" element={<AboutLeadershipTeamPage />} />
                  <Route path="leadership-team/:slug" element={<AboutMentorDetailPage />} />
                  <Route path="appz-family" element={<AboutAppZFamilyPage />} />
                  <Route path="appz-family/:slug" element={<AboutAppZFamilyTeamPage />} />
                  <Route path="founder" element={<AboutBoardOfDirectorsPage />} />
                  <Route path="director" element={<Navigate to="/about/founder" replace />} />
                  <Route path="board-of-directors" element={<Navigate to="/about/founder" replace />} />
                  <Route path="awards" element={<AboutAwardsPage />} />
                  <Route path="awards/:slug" element={<AboutAwardDetailPage />} />
                  <Route path="partners" element={<AboutPartnersPage />} />
                  <Route path="partners/:slug" element={<AboutPartnerDetailPage />} />
                  <Route path="careers" element={<CareersPage hideHero />} />
                  <Route path="contact" element={<ContactPage hideHero />} />
                </Route>
                <Route path="services" element={<ServicesPage />} />
                <Route path="services/:slug" element={<ServiceDetailsPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="products/:slug" element={<ProductDetailPage />} />
                <Route path="portfolio" element={<PortfolioPage />} />
                <Route path="portfolio/:slug" element={<PortfolioDetailPage />} />
                <Route path="case-studies" element={<CaseStudiesPage />} />
                <Route path="case-studies/:slug" element={<CaseStudyDetailPage />} />
                <Route path="startup" element={<StartupPage />} />
                <Route path="startup/:slug" element={<StartupDetailPage />} />
                <Route path="team" element={<TeamPage />} />
                <Route path="team/:slug" element={<TeamDetailPage />} />
                <Route path="founder" element={<FounderPage />} />
                <Route path="events" element={<EventsPage />} />
                <Route path="events/:slug" element={<EventDetailPage />} />
                <Route path="blog" element={<BlogPage />} />
                <Route path="blog/:slug" element={<BlogDetailPage />} />
                <Route path="asr" element={<AsrPage />} />
                <Route path="asr/:slug" element={<AsrDetailPage />} />
                <Route path="careers" element={<CareersPage />} />
                <Route path="careers/:slug" element={<CareerDetailPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="consultation" element={<ConsultationPage />} />
                <Route path="project-enquiry" element={<ProjectEnquiryPage />} />
                <Route path="quotation" element={<QuotationPage />} />
                <Route path="legal/:slug" element={<LegalPage />} />
                <Route path="privacy-policy" element={<LegalPage slug="privacy-policy" />} />
                <Route path="privacy" element={<Navigate to="/privacy-policy" replace />} />
                <Route path="terms" element={<LegalPage slug="terms" />} />
              </Route>

              <Route path="admin/login" element={<AdminLogin />} />
              <Route path="admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="settings" element={<SettingsRoute><AdminSettings /></SettingsRoute>} />
                <Route path="managers" element={<SettingsRoute><AdminManagers /></SettingsRoute>} />
                <Route path="account" element={<AdminAccountSecurity />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="service-categories" element={<Navigate to="/admin/services" replace />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="case-studies" element={<AdminCaseStudies />} />
                <Route path="team" element={<AdminTeam />} />
                <Route path="about/overview" element={<SettingsRoute><AdminSettings lockedTab="overview" /></SettingsRoute>} />
                <Route path="about/corporate-info" element={<SettingsRoute><AdminSettings lockedTab="journey" /></SettingsRoute>} />
                <Route path="about/leadership-team" element={<AdminTeam lockedSection="executive" />} />
                <Route path="about/mentors" element={<AdminTeam lockedSection="leadership" />} />
                <Route path="about/appz-family" element={<AdminTeam lockedSection="family" />} />
                <Route path="about/founder" element={<AdminDirectors />} />
                <Route path="about/awards" element={<AdminAwards />} />
                <Route path="about/partners" element={<AdminPartners />} />
                <Route path="events" element={<AdminEvents />} />
                <Route path="blogs" element={<AdminBlogs />} />
                <Route path="asr" element={<AdminAsr />} />
                <Route path="testimonials" element={<AdminTestimonials />} />
                <Route path="employee-testimonials" element={<AdminEmployeeTestimonials />} />
                <Route path="faqs" element={<AdminFaqs />} />
                <Route path="directors" element={<AdminDirectors />} />
                <Route path="awards" element={<AdminAwards />} />
                <Route path="partners" element={<AdminPartners />} />
                <Route path="startups" element={<AdminStartups />} />
                <Route path="legal-pages" element={<AdminLegalPages />} />
                <Route path="jobs" element={<AdminJobs />} />
                <Route path="job-applications" element={<AdminJobApplications />} />
                <Route path="enquiries" element={<AdminEnquiries />} />
                <Route path="project-enquiries" element={<AdminEnquiries />} />
                <Route path="quotation-requests" element={<AdminQuotations />} />
                <Route path="product-requests" element={<AdminProductRequests />} />
                <Route path="consultants" element={<AdminConsultants />} />
                <Route path="consultations" element={<AdminConsultations />} />
                <Route path="newsletter" element={<AdminNewsletter />} />
              </Route>
            </Routes>
            <Toaster position="top-right" />
          </BrowserRouter>
        </AuthProvider>
        </ThemeProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
}
