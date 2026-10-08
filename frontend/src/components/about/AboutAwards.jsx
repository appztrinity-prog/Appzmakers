import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { FaArrowRight, FaBuilding, FaCalendarDays, FaTrophy, FaUsers } from 'react-icons/fa6';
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

function AwardImage({ award, className = 'h-20 w-20' }) {
  const src = resolveMediaUrl(award.image);
  if (src) {
    return (
      <img
        src={src}
        alt={award.title}
        loading="lazy"
        className={`${className} rounded-xl object-cover`}
      />
    );
  }
  return (
    <div
      className={`${className} mx-auto flex items-center justify-center rounded-xl bg-[#EFF6FF] text-xl font-bold text-[#0F4ED8]`}
    >
      {(award.year || award.title || '?').toString().slice(0, 4)}
    </div>
  );
}

function ItemGrid({ items }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((award, i) => (
        <motion.div
          key={award.id || `${award.title}-${i}`}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.05 }}
        >
          <Link
            to={awardDetailPath(award)}
            className="group flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-lg shadow-primary-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="mx-auto mb-4">
              <AwardImage award={award} />
            </div>
            <h3 className="font-bold text-[#0A1F44] transition-colors group-hover:text-[#0F4ED8]">
              {award.title}
            </h3>
            {award.organization ? (
              <p className="mt-2 text-sm text-slate-500">{award.organization}</p>
            ) : null}
            {award.year ? (
              <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{award.year}</p>
            ) : null}
            <span className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#0F4ED8]">
              View details{' '}
              <FaArrowRight className="text-[10px] transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

function TypeSection({ eyebrow, title, emptyMessage, items, icon: Icon }) {
  return (
    <div className="mb-16 last:mb-0">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">
            {Icon ? <Icon className="text-base" /> : null}
            {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#0A1F44] sm:text-3xl">{title}</h2>
        </div>
        <p className="text-sm font-semibold text-slate-500">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center text-slate-500">
          {emptyMessage}
        </div>
      ) : (
        <ItemGrid items={items} />
      )}
    </div>
  );
}

export default function AboutAwards({ awards = [] }) {
  const list = Array.isArray(awards) ? awards : [];
  const awardItems = list.filter((item) => !isParticipant(item));
  const participantItems = list.filter((item) => isParticipant(item));

  return (
    <section id="awards" className="scroll-mt-44 section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">
            Awards and Participants
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">
            Recognition for excellence
          </h2>
          <p className="mt-3 text-sm text-slate-500 sm:text-base">
            Awards we have won and events we have participated in — open any item for full details.
          </p>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center text-slate-500">
            Awards and Participants will appear here once they are published.
          </div>
        ) : (
          <>
            <TypeSection
              eyebrow="Awards"
              title="Awards we have earned"
              emptyMessage="No awards published yet."
              items={awardItems}
              icon={FaTrophy}
            />
            <TypeSection
              eyebrow="Participants"
              title="Events we have participated in"
              emptyMessage="No participant entries published yet."
              items={participantItems}
              icon={FaUsers}
            />
          </>
        )}
      </div>
    </section>
  );
}

export function AboutAwardProfile({ award }) {
  if (!award) return null;

  const image = resolveMediaUrl(award.image);
  const typeLabel = awardTypeLabel(award);
  const TypeIcon = isParticipant(award) ? FaUsers : FaTrophy;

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
          className="inline-flex items-center text-sm font-semibold text-[#0F4ED8] hover:underline"
        >
          ← Awards and Participants
        </Link>

        <article className="mx-auto mt-6 max-w-4xl overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-primary-900/5">
          <div className="grid gap-0 md:grid-cols-[280px_1fr]">
            <div className="flex min-h-[240px] items-center justify-center bg-slate-50 p-8 md:min-h-[320px]">
              {image ? (
                <img
                  src={image}
                  alt={award.title}
                  className="max-h-56 w-full max-w-[200px] object-contain md:max-h-64"
                />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#0F4ED8]">
                  <TypeIcon className="text-5xl" />
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-col justify-center p-6 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#34D399]">
                {typeLabel}
              </p>
              <h1 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">{award.title}</h1>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                {award.organization ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 font-semibold text-slate-600">
                    <FaBuilding className="text-[#0F4ED8]" />
                    {award.organization}
                  </span>
                ) : null}
                {award.year ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3 py-1.5 font-semibold text-[#0F4ED8]">
                    <FaCalendarDays />
                    {award.year}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </article>

        {award.description ? (
          <section className="mx-auto mt-6 max-w-4xl rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-[#0A1F44]">About</h2>
            <FormattedText
              className="mt-5 text-base leading-relaxed text-slate-600"
              text={award.description}
            />
          </section>
        ) : null}
      </div>
    </section>
  );
}
