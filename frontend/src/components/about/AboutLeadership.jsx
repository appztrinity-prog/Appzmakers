import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaSearch } from 'react-icons/fa';
import {
  FaEnvelope,
  FaPhone,
  FaLocationDot,
  FaGlobe,
  FaGraduationCap,
  FaTrophy,
  FaLinkedinIn,
  FaXTwitter,
  FaFacebookF,
  FaInstagram,
  FaYoutube,
} from 'react-icons/fa6';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import FormattedText from '../ui/FormattedText';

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
    team.email,
    team.location,
    ...(team.education || []).flatMap((item) => [item.degree, item.institution, item.description]),
    ...(team.achievements || []).flatMap((item) => [item.title, item.description]),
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

const LEADERSHIP_ROLE_ORDER = [
  { value: 'ceo', label: 'CEO' },
  { value: 'cto', label: 'CTO' },
  { value: 'coo', label: 'COO' },
  { value: 'cfo', label: 'CFO' },
  { value: 'manager', label: 'Managers' },
  { value: 'other', label: 'Other leadership' },
];

function MentorCard({ mentor, delay = 0, profileBasePath = '/about/leadership-team' }) {
  const name = mentor.lead_name || mentor.name;
  const photo = mentor.lead_image;
  const img = resolveMediaUrl(photo);
  const href = `${profileBasePath}/${mentor.slug || mentor.id}`;
  // Show only the role entered in admin — do not remap to presets (e.g. "Manager" → "Managers")
  const typedRole = String(mentor.leadership_role || '').trim();
  const positionText = String(mentor.lead_position || '').trim();
  const showPosition =
    positionText && positionText.toLowerCase() !== typedRole.toLowerCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
    >
      <Link
        to={href}
        className="group block overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg shadow-primary-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
      >
        <div className="relative overflow-hidden bg-slate-100">
          {img ? (
            <img
              src={img}
              alt={name}
              loading="lazy"
              className="h-64 w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-64 w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-5xl font-bold text-slate-400">
              {(name || '?').charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="p-5">
          {typedRole ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#34D399]">
              {typedRole}
            </p>
          ) : null}
          <h3 className={`text-lg font-bold text-[#0A1F44] ${typedRole ? 'mt-1.5' : ''}`}>{name}</h3>
          {showPosition ? <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{positionText}</p> : null}
        </div>
      </Link>
    </motion.div>
  );
}

export function AboutMentorProfile({
  mentor,
  listPath = '/about/leadership-team',
  listLabel = 'Our mentors',
  eyebrow = 'Our mentors',
  showTopics = true,
}) {
  const name = mentor.lead_name || mentor.name;
  // Show only the role entered in admin — do not remap to presets (e.g. "Manager" → "Managers")
  const typedRole = String(mentor.leadership_role || '').trim();
  const position = String(mentor.lead_position || '').trim();
  const showPosition = position && position.toLowerCase() !== typedRole.toLowerCase();
  const message = mentor.description || '';
  const topics = topicsList(mentor);
  const img = resolveMediaUrl(mentor.lead_image);
  const education = (mentor.education || []).filter((item) => item?.degree || item?.institution);
  const achievements = (mentor.achievements || []).filter((item) => item?.title);
  const socials = [
    { href: mentor.linkedin, label: 'LinkedIn', icon: FaLinkedinIn },
    { href: mentor.twitter, label: 'X', icon: FaXTwitter },
    { href: mentor.facebook, label: 'Facebook', icon: FaFacebookF },
    { href: mentor.instagram, label: 'Instagram', icon: FaInstagram },
    { href: mentor.youtube, label: 'YouTube', icon: FaYoutube },
    { href: mentor.website, label: 'Website', icon: FaGlobe },
  ].filter((item) => item.href);
  const phoneHref = mentor.phone ? `tel:${String(mentor.phone).replace(/\s/g, '')}` : '';
  const mailHref = mentor.email ? `mailto:${mentor.email}` : '';

  return (
    <section className="section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <Link
          to={listPath}
          className="inline-flex items-center text-sm font-semibold text-[#0F4ED8] hover:underline"
        >
          ← {listLabel}
        </Link>

        <article className="mx-auto mt-6 max-w-4xl rounded-3xl border border-slate-100 bg-white shadow-lg shadow-primary-900/5">
          <div className="grid gap-0 md:grid-cols-[320px_1fr]">
            <div className="min-h-[320px] overflow-hidden rounded-t-3xl bg-slate-100 md:rounded-l-3xl md:rounded-tr-none">
              {img ? (
                <img src={img} alt={name} className="h-full w-full object-cover object-top" />
              ) : (
                <div className="flex h-full min-h-[320px] items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-6xl font-bold text-slate-400">
                  {(name || '?').charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-col justify-center p-6 sm:p-10">
              {typedRole ? (
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">
                  {typedRole}
                </p>
              ) : showTopics ? (
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">
                  {eyebrow}
                </p>
              ) : null}
              <h1 className={`text-3xl font-bold text-[#0A1F44] sm:text-4xl ${typedRole || showTopics ? 'mt-2' : ''}`}>
                {name}
              </h1>
              {showPosition ? <p className="mt-2 text-base font-semibold text-[#0F4ED8]">{position}</p> : null}
              {showTopics && topics.length > 0 ? (
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Mentorship topics</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              {socials.length > 0 ? (
                <div className="mt-6 flex flex-wrap gap-2">
                  {socials.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.label}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-[#0A1F44] transition hover:border-[#0F4ED8] hover:text-[#0F4ED8]"
                      >
                        <Icon />
                      </a>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        </article>

        {message ? (
          <section className="mx-auto mt-6 max-w-4xl rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-[#0A1F44]">About</h2>
            <FormattedText
              className="mt-5 text-base leading-relaxed text-slate-600"
              text={message}
            />
          </section>
        ) : null}

        {(mentor.email || mentor.phone || mentor.location) && (
          <section className="mx-auto mt-6 max-w-4xl rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-[#0A1F44]">Contact details</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {mentor.email ? (
                <a href={mailHref} className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0F4ED8]"><FaEnvelope /></span>
                  <span className="text-sm text-slate-600">{mentor.email}</span>
                </a>
              ) : null}
              {mentor.phone ? (
                <a href={phoneHref} className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0F4ED8]"><FaPhone /></span>
                  <span className="text-sm text-slate-600">{mentor.phone}</span>
                </a>
              ) : null}
              {mentor.location ? (
                <div className="flex items-center gap-3 rounded-xl p-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0F4ED8]"><FaLocationDot /></span>
                  <span className="text-sm text-slate-600">{mentor.location}</span>
                </div>
              ) : null}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="mx-auto mt-6 max-w-4xl rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F4ED8]">
                <FaGraduationCap />
              </span>
              <h2 className="text-2xl font-bold text-[#0A1F44]">Education qualification</h2>
            </div>
            <ol className="relative space-y-6 border-l border-slate-200 pl-6">
              {education.map((item, index) => (
                <li key={`${item.degree}-${index}`}>
                  <p className="font-bold text-[#0A1F44]">{item.degree}</p>
                  <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">
                    {[item.institution, item.year].filter(Boolean).join(' · ')}
                  </p>
                  {item.description ? <p className="mt-2 text-sm text-slate-600">{item.description}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        )}

        {achievements.length > 0 && (
          <section className="mx-auto mt-6 max-w-4xl rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F4ED8]">
                <FaTrophy />
              </span>
              <h2 className="text-2xl font-bold text-[#0A1F44]">Achievements</h2>
            </div>
            <ul className="space-y-4">
              {achievements.map((item, index) => (
                <li key={`${item.title}-${index}`} className="rounded-2xl bg-[#F8FAFC] p-4">
                  <p className="font-bold text-[#0A1F44]">{item.title}</p>
                  {item.year ? <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{item.year}</p> : null}
                  {item.description ? <p className="mt-2 text-sm text-slate-600">{item.description}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </section>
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
  badge = 'Our mentors',
  title = 'Our mentors',
  emptyMessage = 'Mentors will appear here once published.',
  searchPlaceholder = 'Search by name, role, or team…',
  noResultsMessage = 'No teams or people match your search.',
  layout = 'auto',
  profileBasePath = '/about/leadership-team',
  cardEyebrow = 'Mentor',
  groupByRole = false,
  teamCards = false,
}) {
  const [search, setSearch] = useState('');
  const query = normalizeQuery(search);
  const isPeopleView = layout === 'people' || sectionId === 'leadership' || groupByRole;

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
        ) : hasTeams && isPeopleView && groupByRole ? (
          <div className="mx-auto max-w-5xl space-y-12">
            {LEADERSHIP_ROLE_ORDER.map((group) => {
              const people = filteredTeams.filter(
                (person) => (person.leadership_role || 'other') === group.value
              );
              if (!people.length) return null;
              return (
                <div key={group.value}>
                  <h3 className="mb-5 text-xl font-bold text-[#0A1F44]">{group.label}</h3>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {people.map((person, i) => (
                      <MentorCard
                        key={person.id || person.slug}
                        mentor={person}
                        delay={i * 0.05}
                        profileBasePath={profileBasePath}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : hasTeams && isPeopleView ? (
          <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((t, i) => (
              <MentorCard
                key={t.id || t.slug}
                mentor={t}
                delay={i * 0.05}
                profileBasePath={profileBasePath}
              />
            ))}
          </div>
        ) : hasTeams && teamCards ? (
          <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((t, i) => {
              const logo = resolveMediaUrl(t.logo);
              return (
                <motion.div
                  key={t.id || t.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to={`/about/appz-family/${t.slug || t.id}`}
                    className="group flex h-full flex-col items-center rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-lg shadow-primary-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    {logo ? (
                      <img
                        src={logo}
                        alt=""
                        className="h-24 w-24 rounded-2xl border border-slate-100 object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 text-3xl font-bold text-slate-400">
                        {(t.name || '?').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <h3 className="mt-4 text-lg font-bold text-[#0A1F44]">{t.name}</h3>
                  </Link>
                </motion.div>
              );
            })}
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
