import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  FaArrowRight,
  FaBuilding,
  FaCalendarDays,
  FaTrophy,
  FaUsers,
  FaMedal,
  FaAward,
  FaCertificate,
  FaStar,
  FaFilter,
} from 'react-icons/fa6';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import FormattedText from '../ui/FormattedText';

export function isParticipant(item) {
  return String(item?.type || '').toLowerCase() === 'participant';
}

export function awardTypeLabel(item) {
  return isParticipant(item) ? 'Participant' : 'Award';
}

/** Build a stable public path segment for an award (title slug + id). */
export function awardDetailPath(award) {
  if (!award?.id) return '/about/awards';
  const base = String(award.title || 'award')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `/about/awards/${base || 'award'}-${award.id}`;
}

/** Resolve award from list using route param (`slug-id` or plain id). */
export function findAwardByParam(awards, param) {
  const list = Array.isArray(awards) ? awards : [];
  const raw = String(param || '').trim();
  if (!raw) return null;

  const idMatch = raw.match(/(\d+)$/);
  if (idMatch) {
    const id = Number(idMatch[1]);
    const byId = list.find((a) => Number(a.id) === id);
    if (byId) return byId;
  }

  return list.find((a) => awardDetailPath(a).endsWith(`/${raw}`)) || null;
}

function AwardThumbnail({ award, isLarge = false }) {
  const [imgError, setImgError] = useState(false);
  const src = resolveMediaUrl(award.image);
  const isPart = isParticipant(award);

  if (src && !imgError) {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200/60 p-2.5 shadow-md ${
          isLarge ? 'h-64 sm:h-72 w-full sm:w-72' : 'h-48 sm:h-52 w-full'
        }`}
      >
        <img
          src={src}
          alt={award.title}
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full rounded-xl object-contain object-center transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  // Senior UI/UX fallback icon badge when no image or image fails to load
  return (
    <div
      className={`relative mx-auto flex items-center justify-center rounded-2xl shadow-xl transition-transform duration-300 group-hover:scale-105 ${
        isLarge ? 'h-64 sm:h-72 w-full sm:w-72' : 'h-48 sm:h-52 w-full'
      } ${
        isPart
          ? 'bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-800 text-white shadow-emerald-500/25'
          : 'bg-gradient-to-br from-[#0c2e8a] via-blue-600 to-indigo-900 text-white shadow-blue-500/30'
      }`}
    >
      <div className="absolute inset-0 bg-white/10 opacity-30 rounded-2xl" />
      <div className="flex flex-col items-center justify-center gap-2 z-10 p-4 text-center">
        {isPart ? (
          <FaUsers className={isLarge ? 'text-7xl text-emerald-200' : 'text-5xl text-emerald-100'} />
        ) : (
          <FaTrophy className={isLarge ? 'text-7xl text-amber-300' : 'text-5xl text-amber-300'} />
        )}
        <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-white">
          {award.year || (isPart ? 'Event Participant' : 'Award Honor')}
        </span>
      </div>
    </div>
  );
}

export default function AboutAwards({ awards = [] }) {
  const list = Array.isArray(awards) ? awards : [];
  const [filter, setFilter] = useState('all'); // 'all' | 'awards' | 'participants'

  const awardItems = list.filter((item) => !isParticipant(item));
  const participantItems = list.filter((item) => isParticipant(item));

  const filteredItems =
    filter === 'awards'
      ? awardItems
      : filter === 'participants'
        ? participantItems
        : list;

  return (
    <section id="awards" className="relative scroll-mt-44 section-padding bg-[#F8FAFC]">
      {/* Decorative background blurs */}
      <div className="pointer-events-none absolute -top-10 right-0 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-0 h-96 w-96 rounded-full bg-emerald-100/50 blur-3xl" />

      <div className="container-custom relative z-10">
        {/* Header section */}
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-4 py-1.5 shadow-sm">
            <FaTrophy className="text-xs text-[#0c2e8a]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#0c2e8a]">
              Honors & Global Events
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-[#0c2e8a] sm:text-4xl lg:text-5xl tracking-tight">
            Awards & Participants
          </h1>
          <p className="mt-4 text-base text-slate-600 sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Industry accolades earned for engineering excellence, alongside premier global tech summits and forums we have joined.
          </p>

          {/* Filter Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition-all shadow-sm ${filter === 'all'
                ? 'bg-[#0c2e8a] text-white shadow-md'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
            >
              <FaFilter className="text-xs" />
              All Entries ({list.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('awards')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition-all shadow-sm ${filter === 'awards'
                ? 'bg-[#0c2e8a] text-white shadow-md'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
            >
              <FaTrophy className="text-xs text-amber-400" />
              Awards Won ({awardItems.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('participants')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition-all shadow-sm ${filter === 'participants'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
            >
              <FaUsers className="text-xs" />
              Participations ({participantItems.length})
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-[#0c2e8a]">
              <FaMedal />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">No items available</h3>
            <p className="mt-2 text-sm text-slate-500">
              Awards and participation records will appear here once published in the dashboard.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((award, i) => {
              const isPart = isParticipant(award);
              return (
                <motion.div
                  key={award.id || `${award.title}-${i}`}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to={awardDetailPath(award)}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
                  >
                    <div>
                      {/* Top badge and icon */}
                      <div className="flex items-center justify-between mb-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${isPart
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                            : 'bg-amber-50 text-amber-800 border border-amber-200/60'
                            }`}
                        >
                          {isPart ? (
                            <FaUsers className="text-[10px]" />
                          ) : (
                            <FaTrophy className="text-[10px] text-amber-500" />
                          )}
                          {awardTypeLabel(award)}
                        </span>

                        {award.year ? (
                          <span className="flex items-center gap-1 text-xs font-bold text-slate-400">
                            <FaCalendarDays className="text-[10px]" />
                            {award.year}
                          </span>
                        ) : null}
                      </div>

                      {/* Visual Thumbnail */}
                      <div className="mb-5 flex justify-center">
                        <AwardThumbnail award={award} />
                      </div>

                      {/* Content */}
                      <h3 className="text-lg font-bold text-[#0c2e8a] transition-colors group-hover:text-[#0c2e8a] line-clamp-2">
                        {award.title}
                      </h3>

                      {award.organization ? (
                        <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
                          <FaBuilding className="text-slate-400 shrink-0" />
                          <span className="truncate">{award.organization}</span>
                        </p>
                      ) : null}

                      {award.description ? (
                        <p className="mt-3 text-xs leading-relaxed text-slate-500 line-clamp-2">
                          {String(award.description).replace(/<[^>]*>/g, '')}
                        </p>
                      ) : null}
                    </div>

                    {/* Bottom CTA bar */}
                    <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-[#0c2e8a] group-hover:underline">
                        Explore Details
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-[#0c2e8a] transition-transform group-hover:translate-x-1 group-hover:bg-[#0c2e8a] group-hover:text-white">
                        <FaArrowRight className="text-[10px]" />
                      </span>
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

export function AboutAwardProfile({ award }) {
  if (!award) return null;

  const typeLabel = awardTypeLabel(award);
  const isPart = isParticipant(award);
  const TypeIcon = isPart ? FaUsers : FaTrophy;

  return (
    <section className="section-padding bg-[#F8FAFC]">
      <Helmet>
        <title>
          {award.title} | {typeLabel} | AppZ Makers
        </title>
        <meta
          name="description"
          content={
            award.description
              ? String(award.description).replace(/<[^>]*>/g, ' ').slice(0, 160)
              : `${award.title}${award.organization ? ` — ${award.organization}` : ''}${award.year ? ` (${award.year})` : ''}`
          }
        />
      </Helmet>

      <div className="container-custom">
        <Link
          to="/about/awards"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0c2e8a] hover:underline"
        >
          ← Back to Awards and Participants
        </Link>

        {/* Hero Card */}
        <article className="mx-auto mt-6 max-w-4xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/50">
          <div className="grid gap-0 md:grid-cols-[340px_1fr]">
            <div className="flex items-center justify-center bg-slate-50/80 p-8 border-b md:border-b-0 md:border-r border-slate-100">
              <AwardThumbnail award={award} isLarge />
            </div>

            <div className="flex min-w-0 flex-col justify-center p-6 sm:p-10">
              <span
                className={`inline-flex items-center gap-1.5 self-start rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${isPart
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
              >
                <TypeIcon className="text-xs" />
                {typeLabel}
              </span>

              <h1 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0c2e8a] tracking-tight">
                {award.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                {award.organization ? (
                  <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 font-semibold text-slate-700">
                    <FaBuilding className="text-[#0c2e8a]" />
                    {award.organization}
                  </span>
                ) : null}
                {award.year ? (
                  <span className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3.5 py-2 font-semibold text-[#0c2e8a]">
                    <FaCalendarDays />
                    {award.year}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </article>

        {/* Description Section */}
        {award.description ? (
          <section className="mx-auto mt-8 max-w-4xl rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#0c2e8a] flex items-center gap-2">
              <FaAward className="text-[#0c2e8a]" />
              Detailed Summary
            </h2>
            <FormattedText
              className="mt-4 text-base leading-relaxed text-slate-600"
              text={award.description}
            />
          </section>
        ) : null}
      </div>
    </section>
  );
}
