import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FaFacebookF,
  FaXTwitter,
  FaLinkedinIn,
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaPaperPlane,
  FaChevronRight,
} from 'react-icons/fa6';
import { FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from 'react-icons/fa';
import { publicApi, homeApi } from '../../api/services';
import { formatSettingsAddress, normalizePublicSettings } from '../../api/mappers';
import { getApiErrorMessage, isValidEmail, EMAIL_HELP } from '../../utils/apiError';
import Logo from '../ui/Logo';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);
  const formattedAddress = formatSettingsAddress(settings);
  const phone = settings.phone;
  const contactEmail = settings.email;
  const normalizedPhone = phone ? String(phone).replace(/[^\d+]/g, '') : '';

  const socials = [
    { icon: FaLinkedinIn, url: settings.linkedin, label: 'LinkedIn' },
    { icon: FaFacebookF, url: settings.facebook, label: 'Facebook' },
    { icon: FaInstagram, url: settings.instagram, label: 'Instagram' },
    { icon: FaYoutube, url: settings.youtube, label: 'YouTube' },
    { icon: FaTiktok, url: settings.tiktok, label: 'TikTok' },
    { icon: FaXTwitter, url: settings.twitter, label: 'Twitter (X)' },
  ].filter((item) => item.url);

  const description =
    settings.companyShortDescription ||
    settings.company_short_description ||
    '';

  const copyright =
    settings.copyrightText ||
    `© ${new Date().getFullYear()} ${settings.companyName || 'AppZ Makers'}. All rights reserved.`;

  const { data: legalPagesRes } = useQuery({
    queryKey: ['legal-pages', 'public'],
    queryFn: () => publicApi.getLegalPages({ limit: 20 }),
  });
  const legalPages = (legalPagesRes?.data || []).filter((p) => p.slug);

  const { data: servicesRes } = useQuery({
    queryKey: ['footer-services'],
    queryFn: () => publicApi.getServices({ limit: 8, status: 'active' }),
  });
  const serviceLinks = (servicesRes?.data || [])
    .filter((s) => s.slug && s.title)
    .slice(0, 6)
    .map((s) => ({ label: s.title, path: `/services/${s.slug}` }));

  const { data: productsRes } = useQuery({
    queryKey: ['footer-products'],
    queryFn: () => publicApi.getProducts({ limit: 6, status: 'published' }),
  });
  const productLinks = (productsRes?.data || [])
    .filter((p) => p.slug && p.title)
    .slice(0, 6)
    .map((p) => ({ label: p.title, path: `/products/${p.slug}` }));

  const quickLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Case Studies', path: '/case-studies' },
    { label: 'Careers', path: '/careers' },
    { label: 'Contact', path: '/contact' },
  ];

  const subscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    if (!isValidEmail(email)) {
      toast.error(EMAIL_HELP);
      return;
    }
    setLoading(true);
    try {
      await publicApi.submitNewsletter({ email, source: 'footer' });
      toast.success('Thank you for subscribing to our newsletter!');
      setEmail('');
    } catch (err) {
      const msg = err?.response?.data?.message || '';
      if (err?.response?.status === 409 || /already subscribed/i.test(msg)) {
        toast.error('You are already subscribed to our newsletter.');
      } else {
        toast.error(getApiErrorMessage(err, 'Unable to subscribe right now. Please try again.'));
      }
    } finally {
      setLoading(false);
    }
  };

  const LegalLink = ({ to, children }) =>
    String(to).startsWith('http') ? (
      <a href={to} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent-300">
        {children}
      </a>
    ) : (
      <Link to={to} className="transition-colors hover:text-accent-300">
        {children}
      </Link>
    );

  const legalPath = (slug) => {
    if (slug === 'privacy-policy') return '/privacy-policy';
    if (slug === 'terms') return '/terms';
    return `/legal/${slug}`;
  };

  const hasOfferings = serviceLinks.length > 0 || productLinks.length > 0;

  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-[#0c2e8a] via-[#0a2675] to-[#071b54] text-slate-200">
      {/* Top luminous gradient hairline with centered brand prism node */}
      <div className="relative h-px w-full bg-gradient-to-r from-transparent via-[#50d8af]/80 to-transparent">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] border border-[#50d8af] bg-[#0c2e8a] shadow-[0_0_16px_rgba(80,216,175,0.85)]"
        />
      </div>

      {/* Subtle architectural dot-grid matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(#50d8af 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), rgba(0,0,0,0.15))',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), rgba(0,0,0,0.15))',
        }}
      />

      {/* Precision SVG geometric orbital rings & constellation lines (top-right artifact) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] opacity-[0.16]"
        viewBox="0 0 420 420"
        fill="none"
      >
        <circle cx="210" cy="210" r="190" stroke="#50d8af" strokeWidth="1" strokeDasharray="6 8" />
        <circle cx="210" cy="210" r="138" stroke="#ffffff" strokeWidth="0.75" strokeOpacity="0.45" />
        <circle cx="210" cy="210" r="82" stroke="#50d8af" strokeWidth="1" strokeOpacity="0.65" />
        <line x1="20" y1="210" x2="400" y2="210" stroke="#ffffff" strokeWidth="0.6" strokeOpacity="0.25" />
        <line x1="210" y1="20" x2="210" y2="400" stroke="#ffffff" strokeWidth="0.6" strokeOpacity="0.25" />
        <circle cx="210" cy="72" r="4" fill="#50d8af" />
        <circle cx="348" cy="210" r="3.5" fill="#50d8af" />
        <circle cx="128" cy="210" r="3" fill="#ffffff" />
      </svg>

      {/* Subtle diagonal glass-beam ribbon artifact (left edge) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 bottom-0 h-72 w-72 bg-gradient-to-tr from-[#50d8af]/15 via-[#50d8af]/5 to-transparent"
        style={{ clipPath: 'polygon(0 15%, 100% 100%, 0 100%)' }}
      />

      {/* Ambient glow orbs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-[#50d8af]/15 blur-3xl" />

      {/* Architectural ghost brand watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-2 flex select-none justify-center overflow-hidden"
      >
        <span className="whitespace-nowrap text-[clamp(4rem,13vw,11rem)] font-black uppercase leading-none tracking-[0.14em] text-white/[0.03]">
          APPZ MAKERS
        </span>
      </div>

      <div className="container-custom relative section-padding !pb-10 !pt-16 lg:!pt-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className={hasOfferings ? 'lg:col-span-4' : 'lg:col-span-5'}>
            <div className="relative inline-block">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-r from-accent-400/20 via-primary-500/20 to-accent-400/20 blur-xl"
              />
              <Logo
                variant="light"
                className="relative max-w-full"
                imgClass="block h-[136px] sm:h-[152px] lg:h-[172px] max-w-full scale-105"
                wrapperClass="overflow-hidden rounded-2xl bg-white p-1 shadow-[0_14px_38px_-10px_rgba(35,213,171,0.32)] ring-1 ring-white/50 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_46px_-8px_rgba(35,213,171,0.45)]"
              />
            </div>

            {description && (
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-slate-300/85">
                {description}
              </p>
            )}

            {socials.length > 0 && (
              <div className="mt-7 flex flex-wrap gap-2.5">
                {socials.map(({ icon: Icon, url, label }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-200 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent-400/60 hover:bg-accent-400 hover:text-primary-900 hover:shadow-lg hover:shadow-accent-400/25"
                  >
                    <Icon className="text-sm" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className={hasOfferings ? 'lg:col-span-2' : 'lg:col-span-3'}>
            <h4 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.path}
                    className="group inline-flex items-center gap-1.5 text-slate-300/85 transition-all duration-200 hover:translate-x-1 hover:text-accent-300"
                  >
                    <FaChevronRight className="text-[9px] text-accent-400/50 transition-colors group-hover:text-accent-400" />
                    <span>{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services & Products */}
          {hasOfferings && (
            <div className="lg:col-span-3">
              {serviceLinks.length > 0 && (
                <div>
                  <h4 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                    Services
                  </h4>
                  <ul className="space-y-3 text-sm">
                    {serviceLinks.map((l) => (
                      <li key={l.path}>
                        <Link
                          to={l.path}
                          className="group inline-flex items-center gap-1.5 text-slate-300/85 transition-all duration-200 hover:translate-x-1 hover:text-accent-300"
                        >
                          <FaChevronRight className="shrink-0 text-[9px] text-accent-400/50 transition-colors group-hover:text-accent-400" />
                          <span>{l.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {productLinks.length > 0 && (
                <div className={serviceLinks.length ? 'mt-8' : ''}>
                  <h4 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                    Products
                  </h4>
                  <ul className="space-y-3 text-sm">
                    {productLinks.map((l) => (
                      <li key={l.path}>
                        <Link
                          to={l.path}
                          className="group inline-flex items-center gap-1.5 text-slate-300/85 transition-all duration-200 hover:translate-x-1 hover:text-accent-300"
                        >
                          <FaChevronRight className="shrink-0 text-[9px] text-accent-400/50 transition-colors group-hover:text-accent-400" />
                          <span>{l.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Contact & Newsletter */}
          <div className={hasOfferings ? 'lg:col-span-3' : 'lg:col-span-4'}>
            <h4 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
              Contact
            </h4>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-accent-400">
                  <FaMapMarkerAlt className="text-xs" />
                </span>
                <span className="pt-1 leading-relaxed text-slate-300/90">
                  {formattedAddress || 'Address not set'}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-accent-400">
                  <FaPhoneAlt className="text-xs" />
                </span>
                {normalizedPhone ? (
                  <a href={`tel:${normalizedPhone}`} className="text-slate-300/90 transition-colors hover:text-accent-300">
                    {phone}
                  </a>
                ) : (
                  <span className="text-slate-400">{phone || 'Phone not set'}</span>
                )}
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-accent-400">
                  <FaEnvelope className="text-xs" />
                </span>
                {contactEmail ? (
                  <a href={`mailto:${contactEmail}`} className="break-all text-slate-300/90 transition-colors hover:text-accent-300">
                    {contactEmail}
                  </a>
                ) : (
                  <span className="text-slate-400">Email not set</span>
                )}
              </li>
            </ul>

            <div className="relative mt-7 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#50d8af] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#50d8af]/15 blur-2xl"
              />
              <h4 className="relative text-xs font-bold uppercase tracking-[0.16em] text-white">
                Newsletter
              </h4>
              <p className="mt-1.5 text-xs text-blue-100/80">
                Get product updates and digital insights in your inbox.
              </p>
              <form onSubmit={subscribe} className="mt-3.5 flex flex-col gap-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-white/20 bg-[#081f61]/70 px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/70 outline-none transition-all focus:border-accent-400/70 focus:ring-2 focus:ring-accent-400/25"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-400 to-accent-500 px-4 py-2.5 text-sm font-bold text-primary-900 shadow-lg shadow-accent-400/20 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-accent-400/35 disabled:opacity-60"
                >
                  {loading ? 'Subscribing...' : <>Subscribe <FaPaperPlane className="text-xs" /></>}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs sm:text-sm text-slate-400 md:flex-row">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {legalPages.map((page) => (
              <LegalLink key={page.id || page.slug} to={legalPath(page.slug)}>
                {page.title}
              </LegalLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
