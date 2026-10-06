import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaFacebookF, FaXTwitter, FaLinkedinIn, FaInstagram, FaYoutube, FaPaperPlane } from 'react-icons/fa6';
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
    { icon: FaFacebookF, url: settings.facebook, label: 'Facebook' },
    { icon: FaXTwitter, url: settings.twitter, label: 'X' },
    { icon: FaLinkedinIn, url: settings.linkedin, label: 'LinkedIn' },
    { icon: FaInstagram, url: settings.instagram, label: 'Instagram' },
    { icon: FaYoutube, url: settings.youtube, label: 'YouTube' },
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
      <a href={to} target="_blank" rel="noopener noreferrer" className="hover:text-accent-400">
        {children}
      </a>
    ) : (
      <Link to={to} className="hover:text-accent-400">
        {children}
      </Link>
    );

  const legalPath = (slug) => {
    if (slug === 'privacy-policy') return '/privacy-policy';
    if (slug === 'terms') return '/terms';
    return `/legal/${slug}`;
  };

  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-primary-900 via-[#0a1f44] to-primary-900 text-slate-300">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-accent-400/15 blur-3xl" />

      <div className="container-custom relative section-padding !pb-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 xl:grid-cols-5">
          <div className="xl:col-span-2">
            <Logo variant="light" />
            {description && (
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">{description}</p>
            )}
            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-3">
                {socials.map(({ icon: Icon, url, label }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition-all hover:-translate-y-0.5 hover:bg-accent-400 hover:text-primary-900"
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="mb-5 font-bold text-white">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.path} className="transition-colors hover:text-accent-400">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {(serviceLinks.length > 0 || productLinks.length > 0) && (
          <div>
            {serviceLinks.length > 0 && (
              <>
                <h4 className="mb-5 font-bold text-white">Services</h4>
                <ul className="space-y-3 text-sm">
                  {serviceLinks.map((l) => (
                    <li key={l.path}>
                      <Link to={l.path} className="transition-colors hover:text-accent-400">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {productLinks.length > 0 && (
              <>
                <h4 className={`mb-5 font-bold text-white${serviceLinks.length ? ' mt-8' : ''}`}>Products</h4>
                <ul className="space-y-3 text-sm">
                  {productLinks.map((l) => (
                    <li key={l.path}>
                      <Link to={l.path} className="transition-colors hover:text-accent-400">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          )}

          <div>
            <h4 className="mb-5 font-bold text-white">Contact</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="mt-1 shrink-0 text-accent-400" />
                <span>{formattedAddress || 'Address not set'}</span>
              </li>
              <li className="flex items-center gap-3">
                <FaPhoneAlt className="shrink-0 text-accent-400" />
                {normalizedPhone ? (
                  <a href={`tel:${normalizedPhone}`} className="hover:text-accent-400">
                    {phone}
                  </a>
                ) : (
                  <span className="text-slate-400">{phone || 'Phone not set'}</span>
                )}
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="shrink-0 text-accent-400" />
                {contactEmail ? (
                  <a href={`mailto:${contactEmail}`} className="hover:text-accent-400">
                    {contactEmail}
                  </a>
                ) : (
                  <span className="text-slate-400">Email not set</span>
                )}
              </li>
            </ul>

            <h4 className="mb-4 mt-8 font-bold text-white">Newsletter</h4>
            <form onSubmit={subscribe} className="flex flex-col gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-accent-400/40"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-400 px-4 py-3 text-sm font-bold text-primary-900 transition-all hover:brightness-105 disabled:opacity-60"
              >
                {loading ? 'Subscribing...' : <>Subscribe <FaPaperPlane className="text-xs" /></>}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-slate-400 md:flex-row">
          <p>{copyright}</p>
          <div className="flex flex-wrap justify-center gap-6">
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
