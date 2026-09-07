import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaSearch } from 'react-icons/fa';
import { resolveMediaUrl } from '../../utils/mediaUrl';

function normalizeQuery(value) {
  return String(value || '').trim().toLowerCase();
}

function topicsList(team) {
  if (Array.isArray(team.mentorshipTopics) && team.mentorshipTopics.length) {
    return team.mentorshipTopics;
  }
  if (Array.isArray(team.mentorship_topics) && team.mentorship_topics.length) {
    return team.mentorship_topics;
  }
  if (typeof team.mentorship_topics === 'string' && team.mentorship_topics.trim()) {
    return team.mentorship_topics.split(',').map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

function teamMatchesQuery(team, query) {
  if (!query) return true;
  const parts = [
    team.name,
    team.description,
    team.lead_name,
    team.lead_position,
    ...topicsList(team),
    ...(team.members || []).flatMap((m) => [m.name, m.position]),
    ...(team.services || []).map((s) => s.title),
    ...(team.case_studies || []).map((c) => c.title),
  ];
  const haystack = parts.filter(Boolean).join(' ').toLowerCase();
  return haystack.includes(query);
}

function personMatchesQuery(person, query) {
  if (!query) return true;
  const haystack = [person.name, person.position].filter(Boolean).join(' ').toLowerCase();
  return haystack.includes(query);
}

function PersonCard({ name, position, photo, badge, delay = 0 }) {
  const img = resolveMediaUrl(photo);
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg shadow-primary-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
    >
      <div className="relative overflow-hidden bg-slate-100">
        {img ? (
          <img
            src={img}
            alt={name}
            loading="lazy"
            className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-56 w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-4xl font-bold text-slate-400">
            {(name || '?').charAt(0).toUpperCase()}
          </div>
        )}
        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-[#0F4ED8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
            {badge}
          </span>
        )}
      </div>
      <div className="p-5">
        <h3 className="font-bold text-[#0A1F44]">{name}</h3>
        <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{position}</p>
      </div>
    </motion.article>
  );
}

function MentorCard({ mentor, delay = 0 }) {
  const name = mentor.lead_name || mentor.name;
  const position = mentor.lead_position || 'Mentor';
  const photo = mentor.lead_image;
  const message = mentor.description || '';
  const topics = topicsList(mentor);
  const img = resolveMediaUrl(photo);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg shadow-primary-900/5"
    >
      <div className="grid gap-0 sm:grid-cols-[220px_1fr]">
        <div className="relative min-h-[240px] bg-slate-100">
          {img ? (
            <img src={img} alt={name} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full min-h-[240px] items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-5xl font-bold text-slate-400">
              {(name || '?').charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#34D399]">Mentor</p>
          <h3 className="mt-2 text-2xl font-bold text-[#0A1F44]">{name}</h3>
          <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{position}</p>
          {message ? (
            <p className="mt-4 text-sm leading-relaxed text-slate-600">{message}</p>
          ) : null}
          {topics.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600"
                >
                  {topic}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

/**
 * About teams / mentors section.
 * Leadership uses mentor cards; AppZ Family uses team groups (lead + members).
 */
export default function AboutLeadership({
  teams = [],
  team = [],
  sectionId = 'leadership',
  badge = 'Leadership Team',
  title = 'Our mentors & leaders',
  emptyMessage = 'Leadership team details coming soon.',
  searchPlaceholder = 'Search by name, role, or team…',
  noResultsMessage = 'No teams or people match your search.',
}) {
  const [search, setSearch] = useState('');
  const query = normalizeQuery(search);
  const isMentorsView = sectionId === 'leadership';

  const filteredTeams = useMemo(
    () => (Array.isArray(teams) ? teams.filter((t) => teamMatchesQuery(t, query)) : []),
    [teams, query]
  );
  const filteredPeople = useMemo(
    () => (Array.isArray(team) ? team.filter((m) => personMatchesQuery(m, query)) : []),
    [team, query]
  );

  const hasTeams = filteredTeams.length > 0;
  const hasPeople = filteredPeople.length > 0;
  const hasAnyData = (Array.isArray(teams) && teams.length > 0) || (Array.isArray(team) && team.length > 0);
  const showNoResults = query && hasAnyData && !hasTeams && !hasPeople;

  return (
    <section id={sectionId} className="scroll-mt-44 section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">
            {badge}
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">
            {title}
          </h2>
        </div>

        {hasAnyData ? (
          <div className="mx-auto mb-10 max-w-xl">
            <div className="relative">
              <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label="Search teams"
                className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-[#0A1F44] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#0F4ED8] focus:ring-2 focus:ring-[#0F4ED8]/15"
              />
            </div>
          </div>
        ) : null}

        {showNoResults ? (
          <p className="text-center text-slate-500">{noResultsMessage}</p>
        ) : hasTeams && isMentorsView ? (
          <div className="mx-auto grid max-w-5xl gap-6">
            {filteredTeams.map((t, i) => (
              <MentorCard key={t.id || t.slug} mentor={t} delay={i * 0.05} />
            ))}
          </div>
        ) : hasTeams ? (
          <div className="space-y-14">
            {filteredTeams.map((t) => {
              const services = t.services || [];
              const caseStudies = t.case_studies || [];
              const members = t.members || [];

              return (
                <div key={t.id || t.slug} className="space-y-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex items-start gap-4">
                      {t.logo ? (
                        <img
                          src={resolveMediaUrl(t.logo)}
                          alt=""
                          className="h-14 w-14 rounded-xl border border-slate-100 bg-white object-cover shadow-sm"
                        />
                      ) : null}
                      <div>
                        <h3 className="text-xl font-bold text-[#0A1F44] sm:text-2xl">{t.name}</h3>
                        {t.description ? (
                          <p className="mt-1 max-w-2xl text-sm text-slate-600">{t.description}</p>
                        ) : null}
                      </div>
                    </div>
                    {(services.length > 0 || caseStudies.length > 0) && (
                      <div className="flex max-w-xl flex-wrap gap-2 sm:justify-end">
                        {services.slice(0, 4).map((s) => (
                          <Link
                            key={`svc-${s.id}`}
                            to={s.slug ? `/services/${s.slug}` : '/services'}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-[#0F4ED8] hover:text-[#0F4ED8]"
                          >
                            {s.title}
                          </Link>
                        ))}
                        {caseStudies.slice(0, 3).map((c) => (
                          <Link
                            key={`cs-${c.id}`}
                            to={c.slug ? `/case-studies/${c.slug}` : '/case-studies'}
                            className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 transition hover:border-emerald-300"
                          >
                            {c.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {t.lead_name ? (
                      <PersonCard
                        name={t.lead_name}
                        position={t.lead_position || 'Team Lead'}
                        photo={t.lead_image}
                        badge="Lead"
                      />
                    ) : null}

                    {members.map((m, i) => (
                      <PersonCard
                        key={m.id || `${t.id}-m-${i}`}
                        name={m.name}
                        position={m.position}
                        photo={m.image}
                        delay={(i + 1) * 0.05}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : hasPeople ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredPeople.map((member, i) => (
              <PersonCard
                key={member.id}
                name={member.name}
                position={member.position}
                photo={member.photo}
                delay={i * 0.05}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-slate-500">{emptyMessage}</p>
        )}
      </div>
    </section>
  );
}
