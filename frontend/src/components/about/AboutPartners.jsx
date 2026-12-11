import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { FaArrowRight, FaHandshake, FaBuilding } from 'react-icons/fa6';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import FormattedText from '../ui/FormattedText';

/** Build a stable public path segment for a partner (title slug + id). */
export function partnerDetailPath(partner) {
  if (!partner?.id) return '/about/partners';
  const base = String(partner.title || 'partner')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `/about/partners/${base || 'partner'}-${partner.id}`;
}

/** Resolve partner from list using route param (`slug-id` or plain id). */
export function findPartnerByParam(partners, param) {
  const list = Array.isArray(partners) ? partners : [];
  const raw = String(param || '').trim();
  if (!raw) return null;

  const idMatch = raw.match(/(\d+)$/);
  if (idMatch) {
    const id = Number(idMatch[1]);
    const byId = list.find((p) => Number(p.id) === id);
    if (byId) return byId;
  }

  return list.find((p) => partnerDetailPath(p).endsWith(`/${raw}`)) || null;
}

function PartnerCover({ src, title, tall = false }) {
  const [err, setErr] = useState(false);
  const resolved = resolveMediaUrl(src);

  if (resolved && !err) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-slate-900 ${
          tall ? 'h-56 sm:h-72 md:h-80' : 'h-48 sm:h-52'
        }`}
      >
        <img
          src={resolved}
          alt={`${title} cover`}
          loading="lazy"
          onError={() => setErr(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c2e8a]/65 via-[#0c2e8a]/15 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0c2e8a] via-[#0c2e8a] to-teal-600 ${
        tall ? 'h-56 sm:h-72 md:h-80' : 'h-48 sm:h-52'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      <FaHandshake className="text-5xl text-white/25" />
    </div>
  );
}

function PartnerLogoBadge({ src, title, size = 'md' }) {
  const [err, setErr] = useState(false);
  const resolved = resolveMediaUrl(src);
  const boxClasses =
    size === 'lg'
      ? 'h-24 w-24 sm:h-28 sm:w-28 rounded-2xl p-3'
      : 'h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl p-2';

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-slate-100 bg-white shadow-lg shadow-slate-900/10 ring-4 ring-white ${boxClasses}`}
    >
      {resolved && !err ? (
        <img
          src={resolved}
          alt={`${title} logo`}
          loading="lazy"
          onError={() => setErr(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <FaBuilding className={size === 'lg' ? 'text-3xl text-[#0c2e8a]' : 'text-2xl text-[#0c2e8a]'} />
      )}
    </div>
  );
}

export default function AboutPartners({ partners = [] }) {
  const list = Array.isArray(partners) ? partners : [];

  return (
    <section id="partners" className="relative scroll-mt-44 section-padding bg-[#F8FAFC]">
      <div className="pointer-events-none absolute -top-10 right-0 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-0 h-96 w-96 rounded-full bg-emerald-100/50 blur-3xl" />

      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-4 py-1.5 shadow-sm">
            <FaHandshake className="text-xs text-[#0c2e8a]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#0c2e8a]">
              Strategic Collaborations
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0c2e8a] sm:text-4xl lg:text-5xl">
            Our Partners
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Trusted technology, industry, and delivery partners collaborating with us to build scalable enterprise solutions.
          </p>
        </div>

        {/* Empty State */}
        {list.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-[#0c2e8a]">
              <FaHandshake />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">No partners added yet</h3>
            <p className="mt-2 text-sm text-slate-500">
              Our strategic partners will appear here once published from the admin dashboard.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((partner, i) => {
              const coverImage = partner.cover_image || partner.coverImage;
              const shortDesc = partner.short_description || partner.shortDescription;
              const plainDesc = partner.description
                ? String(partner.description).replace(/<[^>]*>/g, '').trim()
                : '';

              return (
                <motion.div
                  key={partner.id || `${partner.title}-${i}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to={partnerDetailPath(partner)}
                    className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/10"
                  >
                    {/* Cover Image */}
                    <PartnerCover src={coverImage} title={partner.title} />

                    {/* Body */}
                    <div className="relative flex flex-1 flex-col px-6 pb-6">
                      {/* Overlapping Partner Logo */}
                      <div className="-mt-9 mb-4 flex items-end justify-between">
                        <PartnerLogoBadge src={partner.logo} title={partner.title} />
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0c2e8a]">
                          <FaHandshake className="text-[10px]" />
                          Partner
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-xl font-extrabold text-[#0c2e8a] transition-colors group-hover:text-[#0c2e8a]">
                        {partner.title}
                      </h3>

                      {/* Short Description */}
                      {shortDesc ? (
                        <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-700">
                          {shortDesc}
                        </p>
                      ) : null}

                      {/* Description */}
                      {plainDesc ? (
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-500 line-clamp-3">
                          {plainDesc}
                        </p>
                      ) : null}

                      {/* Footer CTA */}
                      <div className="mt-auto pt-5">
                        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                          <span className="text-xs font-bold uppercase tracking-wide text-[#0c2e8a] group-hover:underline">
                            Read Full Story
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[#0c2e8a] transition-all group-hover:translate-x-1 group-hover:bg-[#0c2e8a] group-hover:text-white">
                            <FaArrowRight className="text-[10px]" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function AboutPartnerProfile({ partner }) {
  if (!partner) return null;

  const coverImage = partner.cover_image || partner.coverImage;
  const shortDesc = partner.short_description || partner.shortDescription;

  return (
    <section className="section-padding bg-[#F8FAFC]">
      <Helmet>
        <title>{partner.title} | Our Partners | AppZ Makers</title>
        <meta
          name="description"
          content={
            shortDesc ||
            (partner.description
              ? String(partner.description).replace(/<[^>]*>/g, ' ').slice(0, 160)
              : `${partner.title} — Strategic Partner of AppZ Makers`)
          }
        />
      </Helmet>

      <div className="container-custom">
        <Link
          to="/about/partners"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0c2e8a] hover:underline"
        >
          ← Back to Our Partners
        </Link>

        <article className="mx-auto mt-6 max-w-4xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/50">
          {/* Full Cover Banner */}
          <PartnerCover src={coverImage} title={partner.title} tall />

          {/* Header Content */}
          <div className="relative px-6 pb-8 sm:px-10">
            <div className="-mt-12 mb-5 flex flex-wrap items-end justify-between gap-4 sm:-mt-14">
              <PartnerLogoBadge src={partner.logo} title={partner.title} size="lg" />
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#0c2e8a]">
                <FaHandshake className="text-xs" />
                Official Partner
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#0c2e8a] sm:text-3xl lg:text-4xl">
              {partner.title}
            </h1>

            {shortDesc ? (
              <p className="mt-3 text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
                {shortDesc}
              </p>
            ) : null}

            {partner.description ? (
              <div className="mt-8 border-t border-slate-100 pt-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0c2e8a]">
                  <FaHandshake className="text-[#0c2e8a]" />
                  About This Partnership
                </h2>
                <FormattedText
                  className="mt-4 text-base leading-relaxed text-slate-600"
                  text={partner.description}
                />
              </div>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  );
}
