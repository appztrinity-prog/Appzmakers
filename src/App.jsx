import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import {
  AboutOverviewPage,
  AboutCompanyInfoPage,
  AboutLeadershipTeamPage,
  AboutBoardOfDirectorsPage,
  AboutAwardsPage,
  AboutTeamPage,
} from './pages/AboutSubPages';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailsPage from './pages/ServiceDetailsPage';
import { ProductsPage, ProductDetailPage, PortfolioPage, PortfolioDetailPage } from './pages/ProductsPortfolioPage';
import { TeamPage, TeamDetailPage, FounderPage } from './pages/TeamCaseStudyPage';
import { CaseStudiesPage } from './pages/CaseStudiesPage';
import { CaseStudyDetailPage } from './pages/CaseStudyDetailPage';
import { EventsPage, EventDetailPage, BlogPage, BlogDetailPage } from './pages/EventsBlogPage';
import { CareersPage, CareerDetailPage, ContactPage, ProjectEnquiryPage, QuotationPage } from './pages/CareersContactPage';
import FaqPage from './pages/FaqPage';

import AdminLogin from './admin/AdminLogin';
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import {
  AdminServices, AdminProducts, AdminPortfolio, AdminCaseStudies, AdminTeam,
  AdminEvents, AdminBlogs, AdminTestimonials, AdminJobs,
  AdminSubmissions, AdminHero, AdminSettings, AdminMedia,
  AdminUsers, AdminRoles, AdminSeo,
  AdminAboutTeam, AdminAboutAwards, AdminAboutGallery,
  AdminBoardOfDirectors, AdminCompanyStats, AdminOfficeLocations,
} from './admin/AdminPages';
import AdminFaqs from './admin/AdminFaqs';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } },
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
                  <Route path="leadership-team" element={<AboutLeadershipTeamPage />} />
                  <Route path="board-of-directors" element={<AboutBoardOfDirectorsPage />} />
                  <Route path="awards" element={<AboutAwardsPage />} />
                  <Route path="team" element={<AboutTeamPage />} />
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
                <Route path="team" element={<TeamPage />} />
                <Route path="team/:slug" element={<TeamDetailPage />} />
                <Route path="founder" element={<FounderPage />} />
                <Route path="events" element={<EventsPage />} />
                <Route path="events/:slug" element={<EventDetailPage />} />
                <Route path="blog" element={<BlogPage />} />
                <Route path="blog/:slug" element={<BlogDetailPage />} />
                <Route path="careers" element={<CareersPage />} />
                <Route path="careers/:slug" element={<CareerDetailPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="project-enquiry" element={<ProjectEnquiryPage />} />
                <Route path="quotation" element={<QuotationPage />} />
                <Route path="faq" element={<FaqPage />} />
              </Route>

              <Route path="admin/login" element={<AdminLogin />} />
              <Route path="admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="hero" element={<AdminHero />} />
                <Route path="about" element={<AdminSubmissions endpoint="about-content" title="About Content" columns={[{ key: 'section_key', label: 'Section' }, { key: 'title', label: 'Title' }]} />} />
                <Route path="about-team" element={<AdminAboutTeam />} />
                <Route path="about-awards" element={<AdminAboutAwards />} />
                <Route path="about-gallery" element={<AdminAboutGallery />} />
                <Route path="board-of-directors" element={<AdminBoardOfDirectors />} />
                <Route path="company-stats" element={<AdminCompanyStats />} />
                <Route path="office-locations" element={<AdminOfficeLocations />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="portfolio" element={<AdminPortfolio />} />
                <Route path="case-studies" element={<AdminCaseStudies />} />
                <Route path="founder" element={<AdminSubmissions endpoint="founder" title="Founder" columns={[{ key: 'name', label: 'Name' }, { key: 'title', label: 'Title' }]} />} />
                <Route path="team" element={<AdminTeam />} />
                <Route path="events" element={<AdminEvents />} />
                <Route path="blogs" element={<AdminBlogs />} />
                <Route path="testimonials" element={<AdminTestimonials />} />
                <Route path="faqs" element={<AdminFaqs />} />
                <Route path="jobs" element={<AdminJobs />} />
                <Route path="job-applications" element={<AdminSubmissions endpoint="job-applications" title="Job Applications" columns={[{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'status', label: 'Status' }]} />} />
                <Route path="project-enquiries" element={<AdminSubmissions endpoint="project-enquiries" title="Project Enquiries" columns={[{ key: 'business_name', label: 'Business' }, { key: 'email', label: 'Email' }, { key: 'status', label: 'Status' }]} />} />
                <Route path="quotation-requests" element={<AdminSubmissions endpoint="quotation-requests" title="Quotation Requests" columns={[{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'status', label: 'Status' }]} />} />
                <Route path="consultations" element={<AdminSubmissions endpoint="consultations" title="Consultations" columns={[{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'status', label: 'Status' }]} />} />
                <Route path="newsletter" element={<AdminSubmissions endpoint="newsletter" title="Newsletter Subscribers" columns={[{ key: 'email', label: 'Email' }, { key: 'status', label: 'Status' }]} />} />
                <Route path="media" element={<AdminMedia />} />
                <Route path="seo" element={<AdminSeo />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="roles" element={<AdminRoles />} />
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
