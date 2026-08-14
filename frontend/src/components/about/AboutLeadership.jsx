import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { resolveMediaUrl } from '../../utils/mediaUrl';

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

/**
 * Leadership Team section — driven by admin Teams (lead + members).
 * Falls back to flat legacy member cards if only `team` people array is provided.
 */
export default function AboutLeadership({ teams = [], team = [] }) {
  const hasTeams = Array.isArray(teams) && teams.length > 0;

  return (
    <section id="leadership" className="scroll-mt-44 section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">
            Leadership Team
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">
            People behind the craft
          </h2>
        </div>

        {hasTeams ? (
          <div className="space-y-14">
            {teams.map((t) => {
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
        ) : team.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member, i) => (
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
          <p className="text-center text-slate-500">Leadership team details coming soon.</p>
        )}
      </div>
    </section>
  );
}
