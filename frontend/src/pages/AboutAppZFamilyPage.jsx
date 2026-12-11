import { useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaPeopleGroup,
  FaUserTie,
  FaUsers,
  FaArrowRight,
  FaBriefcase,
  FaCode,
  FaShieldHalved,
  FaStar,
  FaFolderOpen,
  FaHandshake,
  FaLayerGroup,
  FaMagnifyingGlass,
} from 'react-icons/fa6';
import { resolveMediaUrl } from '../utils/mediaUrl';

function PersonCard({ name, position, photo, badge }) {
  const [imgError, setImgError] = useState(false);
  const img = resolveMediaUrl(photo);

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/50">
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200/70">
        {img && !imgError ? (
          <img
            src={img}
            alt={name}
            onError={() => setImgError(true)}
            className="h-64 w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-64 w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50/50 to-slate-200 text-slate-400">
            <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-3xl font-extrabold text-[#0c2e8a] shadow-md">
              {(name || '?').charAt(0).toUpperCase()}
            </span>
            <span className="mt-3 text-xs font-semibold text-slate-400">AppZ Team Member</span>
          </div>
        )}
        {badge ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0c2e8a] to-blue-700 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
            <FaStar className="text-[9px] text-amber-300" />
            {badge}
          </span>
        ) : null}
      </div>
      <div className="p-5">
        <h3 className="font-bold text-[#0c2e8a] text-lg transition-colors group-hover:text-[#0c2e8a]">
          {name}
        </h3>
        {position ? (
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#0c2e8a]">
            <FaBriefcase className="text-[10px]" />
            {position}
          </p>
        ) : null}
      </div>
    </article>
  );
}

const CARD_ACCENTS = [
  { from: 'from-[#0c2e8a]', via: 'via-[#0c2e8a]', to: 'to-[#0c2e8a]', glow: 'bg-blue-400/30', ring: 'group-hover:ring-blue-400/40' },
  { from: 'from-[#052e2b]', via: 'via-[#0d9488]', to: 'to-[#34D399]', glow: 'bg-emerald-300/30', ring: 'group-hover:ring-emerald-400/40' },
  { from: 'from-[#1e1b4b]', via: 'via-[#4f46e5]', to: 'to-[#8b5cf6]', glow: 'bg-violet-400/30', ring: 'group-hover:ring-violet-400/40' },
];

function MiniAvatar({ src, name, className = '' }) {
  const [err, setErr] = useState(false);
  const url = resolveMediaUrl(src);
  if (url && !err) {
    return (
      <img
        src={url}
        alt={name}
        title={name}
        onError={() => setErr(true)}
        className={`h-9 w-9 rounded-full border-2 border-white object-cover shadow-sm ${className}`}
      />
    );
  }
  return (
    <span
      title={name}
      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-slate-200 to-slate-300 text-xs font-bold text-slate-600 shadow-sm ${className}`}
    >
      {(name || '?').charAt(0).toUpperCase()}
    </span>
  );
}

function FamilyTeamCard({ team, index }) {
  const [logoErr, setLogoErr] = useState(false);
  const logo = resolveMediaUrl(team.logo);
  const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
  const members = team.members || [];
  const people = [
    ...(team.lead_name ? [{ name: team.lead_name, image: team.lead_image }] : []),
    ...members.map((m) => ({ name: m.name, image: m.image })),
  ];
  const visible = people.slice(0, 4);
  const extra = people.length - visible.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.07, duration: 0.45 }}
      className="h-full"
    >
      <Link
        to={`/about/appz-family/${team.slug || team.id}`}
        className={`group relative flex h-full flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_8px_30px_rgba(15,31,68,0.06)] ring-1 ring-slate-200/70 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(15,31,68,0.16)] ${accent.ring}`}
      >
        {/* Gradient cover */}
        <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${accent.from} ${accent.via} ${accent.to}`}>
          {/* dot grid pattern */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          />
          <div className={`absolute -right-10 -top-10 h-40 w-40 rounded-full blur-2xl ${accent.glow} transition-transform duration-700 group-hover:scale-150`} />
          <div className="absolute -left-8 bottom-0 h-24 w-24 rounded-full bg-white/10 blur-xl" />

          <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <FaUsers className="text-[10px]" />
            {people.length} {people.length === 1 ? 'Member' : 'Members'}
          </span>
        </div>

        {/* Big logo overlapping the cover */}
        <div className="relative -mt-20 flex justify-center px-6">
          <div className="relative">
            <div className={`absolute inset-0 rounded-[26px] blur-xl opacity-60 ${accent.glow}`} />
            {logo && !logoErr ? (
              <div className="logo-light-badge relative flex h-40 w-40 items-center justify-center overflow-hidden rounded-[26px] bg-white p-3 shadow-xl ring-4 ring-white dark:ring-[#0e1a33] transition-transform duration-500 group-hover:scale-[1.04] group-hover:-rotate-1">
                <img
                  src={logo}
                  alt={team.name}
                  onError={() => setLogoErr(true)}
                  className="h-full w-full rounded-2xl object-contain"
                />
              </div>
            ) : (
              <div className={`relative flex h-40 w-40 items-center justify-center rounded-[26px] bg-gradient-to-br ${accent.from} ${accent.to} text-7xl text-white shadow-xl ring-4 ring-white transition-transform duration-500 group-hover:scale-[1.04] group-hover:-rotate-1`}>
                <FaPeopleGroup />
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col px-7 pb-7 pt-5 text-center">
          <h3 className="text-2xl font-extrabold tracking-tight text-[#0c2e8a] transition-colors group-hover:text-[#0c2e8a]">
            {team.name}
          </h3>
          {team.description ? (
            <p className="mx-auto mt-2.5 max-w-xs text-sm leading-relaxed text-slate-500 line-clamp-3">
              {team.description}
            </p>
          ) : null}

          {/* Footer: lead + avatar stack */}
          <div className="mt-auto pt-6">
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-100 transition-colors group-hover:bg-blue-50/60 dark:bg-slate-800/70 dark:ring-slate-700/80 dark:group-hover:bg-blue-950/60">
              {team.lead_name ? (
                <div className="flex min-w-0 items-center gap-2.5 text-left">
                  <MiniAvatar src={team.lead_image} name={team.lead_name} className="!h-10 !w-10" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Team Lead</p>
                    <p className="truncate text-sm font-bold text-[#0c2e8a]">{team.lead_name}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs font-semibold text-slate-400">AppZ Family</p>
              )}

              {visible.length > 0 && (
                <div className="flex shrink-0 -space-x-2.5">
                  {visible.map((p, i) => (
                    <MiniAvatar key={`${p.name}-${i}`} src={p.image} name={p.name} />
                  ))}
                  {extra > 0 && (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#0c2e8a] text-[11px] font-bold text-white shadow-sm">
                      +{extra}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function AboutAppZFamilyPage() {
  const { appzFamilyTeams = [] } = useOutletContext();
  const [search, setSearch] = useState('');

  const teams = Array.isArray(appzFamilyTeams) ? appzFamilyTeams : [];
  const filteredTeams = teams.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (t.name && t.name.toLowerCase().includes(q)) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.lead_name && t.lead_name.toLowerCase().includes(q))
    );
  });

  return (
    <section id="appz-family" className="relative scroll-mt-44 section-padding bg-[#F8FAFC]">
      {/* Background radial soft light */}
      <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 right-0 h-96 w-96 rounded-full bg-emerald-100/50 blur-3xl" />

      <div className="container-custom relative z-10">
        {/* Header */}
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-4 py-1.5 shadow-sm">
            <FaPeopleGroup className="text-xs text-[#0c2e8a]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#0c2e8a]">
              Culture & Engineering Divisions
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-[#0c2e8a] sm:text-4xl lg:text-5xl tracking-tight">
            AppZ Family
          </h1>
          <p className="mt-4 text-base text-slate-600 sm:text-lg max-w-2xl mx-auto leading-relaxed">
            The collaborative squads, cross-functional squads, and specialists driving digital innovation and enterprise execution at AppZ Makers.
          </p>

          {/* Search Bar */}
          {teams.length > 0 && (
            <div className="mx-auto mt-8 max-w-md">
              <div className="relative">
                <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search family teams or leads..."
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-[#0c2e8a] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#0c2e8a] focus:ring-2 focus:ring-[#0c2e8a]/15"
                />
              </div>
            </div>
          )}
        </div>

        {/* Teams Grid */}
        {filteredTeams.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-[#0c2e8a]">
              <FaPeopleGroup />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              {search ? 'No teams match your search' : 'No teams published yet'}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {search
                ? 'Try a different keyword or clear the search field.'
                : 'AppZ Family squads and teams will appear here once published from the admin dashboard.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((team, idx) => (
              <FamilyTeamCard key={team.id || team.slug || idx} team={team} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function AboutAppZFamilyTeamPage() {
  const { slug } = useParams();
  const { appzFamilyTeams } = useOutletContext();
  const team = (appzFamilyTeams || []).find(
    (item) => String(item.slug) === String(slug) || String(item.id) === String(slug)
  );

  if (!team) {
    return (
      <section className="section-padding bg-[#F8FAFC]">
        <div className="container-custom text-center">
          <p className="text-slate-500">This team is not available.</p>
          <Link
            to="/about/appz-family"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0c2e8a] px-5 py-2.5 text-sm font-semibold text-white shadow"
          >
            ← Back to AppZ Family
          </Link>
        </div>
      </section>
    );
  }

  const logo = resolveMediaUrl(team.logo);
  const members = team.members || [];
  const caseStudies = team.case_studies || [];
  const services = team.services || [];

  return (
    <section className="section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <Link
          to="/about/appz-family"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0c2e8a] hover:underline"
        >
          ← Back to AppZ Family
        </Link>

        {/* Hero Card for Squad */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-xl shadow-slate-200/50 dark:border-slate-700/80 dark:bg-[#0e1a33] dark:shadow-black/30">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            {logo ? (
              <div className="logo-light-badge flex h-28 w-28 sm:h-36 sm:w-36 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-slate-100 bg-white p-3 shadow-lg dark:border-slate-700">
                <img src={logo} alt={team.name} className="h-full w-full rounded-2xl object-contain" />
              </div>
            ) : (
              <div className="flex h-28 w-28 sm:h-36 sm:w-36 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-[#0c2e8a] via-blue-600 to-indigo-800 text-5xl sm:text-6xl font-bold text-white shadow-xl shadow-blue-500/25">
                <FaPeopleGroup />
              </div>
            )}

            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700/50">
                <FaUsers className="text-[10px]" />
                AppZ Family Squad
              </span>
              <h1 className="mt-2 text-3xl font-extrabold text-[#0c2e8a] dark:text-white sm:text-4xl">
                {team.name}
              </h1>
              {team.description ? (
                <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {team.description}
                </p>
              ) : null}
            </div>
          </div>

          {/* Associated Services & Case Studies */}
          {(services.length > 0 || caseStudies.length > 0) && (
            <div className="mt-8 border-t border-slate-100 dark:border-slate-700/80 pt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-300 mb-3.5">
                Squad Capabilities &amp; Deliverables
              </h4>
              <div className="flex flex-wrap gap-2.5">
                {services.map((s) => (
                  <Link
                    key={`svc-${s.id}`}
                    to={s.slug ? `/services/${s.slug}` : '/services'}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-[#0c2e8a] transition hover:bg-blue-100 dark:border-blue-500/40 dark:bg-blue-950/70 dark:text-blue-200 dark:hover:border-blue-400 dark:hover:bg-blue-900/80 dark:hover:text-white"
                  >
                    <FaCode className="text-[10px] dark:text-blue-400" />
                    {s.title}
                  </Link>
                ))}
                {caseStudies.map((c) => (
                  <Link
                    key={`cs-${c.id}`}
                    to={c.slug ? `/case-studies/${c.slug}` : '/case-studies'}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-950/70 dark:text-emerald-200 dark:hover:border-emerald-400 dark:hover:bg-emerald-900/80 dark:hover:text-white"
                  >
                    <FaFolderOpen className="text-[10px] dark:text-emerald-400" />
                    {c.title}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Squad Members */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#0c2e8a] sm:text-3xl">Squad Roster</h2>
              <p className="text-sm text-slate-500 mt-1">
                The engineers, leads, and makers who bring this squad to life.
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-4 py-1.5 text-xs font-bold text-slate-700">
              {(team.lead_name ? 1 : 0) + members.length} Total
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.lead_name ? (
              <PersonCard
                name={team.lead_name}
                position={team.lead_position || 'Team Lead'}
                photo={team.lead_image}
                badge="Lead"
              />
            ) : null}
            {members.map((member, index) => (
              <PersonCard
                key={member.id || `${team.id}-m-${index}`}
                name={member.name}
                position={member.position}
                photo={member.image}
              />
            ))}
          </div>

          {!team.lead_name && members.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-500">
              No member details published for this squad yet.
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
