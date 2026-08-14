import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  FaEnvelope,
  FaPhone,
  FaLocationDot,
  FaGlobe,
  FaQuoteLeft,
  FaGraduationCap,
  FaBriefcase,
  FaTrophy,
  FaLinkedinIn,
  FaXTwitter,
  FaFacebookF,
  FaInstagram,
  FaYoutube,
} from 'react-icons/fa6';
import { resolveMediaUrl } from '../../utils/mediaUrl';

function asList(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function socialLinks(director) {
  return [
    { href: director.linkedin, label: 'LinkedIn', icon: FaLinkedinIn },
    { href: director.twitter, label: 'X', icon: FaXTwitter },
    { href: director.facebook, label: 'Facebook', icon: FaFacebookF },
    { href: director.instagram, label: 'Instagram', icon: FaInstagram },
    { href: director.youtube, label: 'YouTube', icon: FaYoutube },
    { href: director.website, label: 'Website', icon: FaGlobe },
  ].filter((item) => item.href && item.href !== '#');
}

function ContactRow({ icon: Icon, href, children }) {
  if (!children) return null;
  const content = (
    <>
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0F4ED8]">
        <Icon />
      </span>
      <span className="min-w-0 break-words text-sm text-slate-600">{children}</span>
    </>
  );
  if (href) {
    return (
      <a href={href} className="flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-slate-50">
        {content}
      </a>
    );
  }
  return <div className="flex items-start gap-3 p-2">{content}</div>;
}

export default function AboutBoardOfDirectors({ director = null, board = [] }) {
  const profile = director || (Array.isArray(board) ? board[0] : null);

  if (!profile) {
    return (
      <section id="director" className="scroll-mt-44 section-padding bg-white">
        <div className="container-custom">
          <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-slate-200 bg-[#F8FAFC] px-6 py-16 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">Director</p>
            <h2 className="mt-2 text-2xl font-bold text-[#0A1F44]">Director profile coming soon</h2>
            <p className="mt-3 text-slate-500">The director portfolio will appear here once it is published.</p>
          </div>
        </div>
      </section>
    );
  }

  const banner = resolveMediaUrl(profile.banner_image || profile.bannerImage);
  const photo = resolveMediaUrl(profile.image);
  const education = asList(profile.education);
  const experience = asList(profile.experience);
  const achievements = asList(profile.achievements);
  const specialties = asList(profile.specialties);
  const socials = socialLinks(profile);
  const bio = profile.biography || profile.description || '';
  const years = profile.experience_years || profile.experienceYears;

  return (
    <section id="director" className="scroll-mt-44 bg-white pb-20">
      <Helmet>
        <title>{profile.name} | Director | AppZ Makers</title>
        <meta
          name="description"
          content={profile.tagline || profile.description || `${profile.name}, ${profile.designation} at AppZ Makers.`}
        />
      </Helmet>

      <div className="relative overflow-hidden bg-[#0A1F44]">
        {banner ? (
          <img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A1F44] via-[#0F4ED8] to-[#0A1F44]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F44] via-[#0A1F44]/70 to-[#0A1F44]/30" />
        <div className="container-custom relative z-10 pt-16 pb-28 sm:pt-20 sm:pb-32">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#48D0B3]">Director</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            {profile.name}
          </h1>
          <p className="mt-3 text-lg font-semibold text-[#48D0B3]">{profile.designation}</p>
          {profile.tagline && (
            <p className="mt-4 max-w-2xl text-base text-slate-200 sm:text-lg">{profile.tagline}</p>
          )}
        </div>
      </div>

      <div className="container-custom relative z-20 -mt-16 sm:-mt-20">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-8">
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-primary-900/5"
            >
              <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:p-8">
                <div className="-mt-20 shrink-0 sm:-mt-24">
                  {photo ? (
                    <img
                      src={photo}
                      alt={profile.name}
                      className="h-36 w-36 rounded-3xl border-4 border-white object-cover shadow-lg sm:h-44 sm:w-44"
                    />
                  ) : (
                    <div className="flex h-36 w-36 items-center justify-center rounded-3xl border-4 border-white bg-[#EFF6FF] text-4xl font-bold text-[#0F4ED8] shadow-lg sm:h-44 sm:w-44">
                      {(profile.name || '?').charAt(0)}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex flex-wrap items-center gap-3">
                    {years ? (
                      <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#0F4ED8]">
                        {years}+ years experience
                      </span>
                    ) : null}
                    {profile.location ? (
                      <span className="text-sm font-medium text-slate-500">{profile.location}</span>
                    ) : null}
                  </div>
                  {profile.description && profile.biography && profile.description !== profile.biography && (
                    <p className="mt-3 text-slate-600">{profile.description}</p>
                  )}
                  {socials.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {socials.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={item.label}
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8FAFC] text-[#0F4ED8] transition-colors hover:bg-[#0F4ED8] hover:text-white"
                        >
                          <item.icon />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.article>

            {bio && (
              <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <h2 className="text-2xl font-bold text-[#0A1F44]">About</h2>
                {profile.quote && (
                  <blockquote className="mt-5 flex gap-3 rounded-2xl bg-[#F8FAFC] p-5 text-slate-700">
                    <FaQuoteLeft className="mt-1 shrink-0 text-[#48D0B3]" />
                    <p className="text-lg italic leading-relaxed">“{profile.quote}”</p>
                  </blockquote>
                )}
                <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-600">
                  {String(bio)
                    .split(/\n{2,}/)
                    .map((para) => para.trim())
                    .filter(Boolean)
                    .map((para) => (
                      <p key={para.slice(0, 40)}>{para}</p>
                    ))}
                </div>
              </section>
            )}

            {education.length > 0 && (
              <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F4ED8]">
                    <FaGraduationCap />
                  </span>
                  <h2 className="text-2xl font-bold text-[#0A1F44]">Education</h2>
                </div>
                <ol className="relative space-y-6 border-l border-slate-200 pl-6">
                  {education.map((item, index) => (
                    <li key={`${item.degree}-${index}`}>
                      <span className="absolute -left-[7px] mt-1.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#0F4ED8]" />
                      <p className="font-bold text-[#0A1F44]">{item.degree || item.title}</p>
                      <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">
                        {[item.institution, item.year].filter(Boolean).join(' · ')}
                      </p>
                      {item.description && <p className="mt-2 text-sm text-slate-600">{item.description}</p>}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {experience.length > 0 && (
              <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F4ED8]">
                    <FaBriefcase />
                  </span>
                  <h2 className="text-2xl font-bold text-[#0A1F44]">Career</h2>
                </div>
                <div className="space-y-5">
                  {experience.map((item, index) => (
                    <article key={`${item.title}-${index}`} className="rounded-2xl bg-[#F8FAFC] p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-[#0A1F44]">{item.title}</h3>
                          {item.company && <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{item.company}</p>}
                        </div>
                        {item.period && (
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500">
                            {item.period}
                          </span>
                        )}
                      </div>
                      {item.description && <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.description}</p>}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {achievements.length > 0 && (
              <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0F4ED8]">
                    <FaTrophy />
                  </span>
                  <h2 className="text-2xl font-bold text-[#0A1F44]">Achievements</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {achievements.map((item, index) => (
                    <article key={`${item.title || item}-${index}`} className="rounded-2xl border border-slate-100 p-5">
                      {item.year && <p className="text-xs font-bold uppercase tracking-wide text-[#48D0B3]">{item.year}</p>}
                      <h3 className="mt-1 font-bold text-[#0A1F44]">{item.title || item}</h3>
                      {item.description && <p className="mt-2 text-sm text-slate-600">{item.description}</p>}
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-40 lg:self-start">
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#0A1F44]">Contact</h2>
              <div className="mt-4 space-y-1">
                <ContactRow icon={FaEnvelope} href={profile.email ? `mailto:${profile.email}` : undefined}>
                  {profile.email}
                </ContactRow>
                <ContactRow icon={FaPhone} href={profile.phone ? `tel:${profile.phone}` : undefined}>
                  {profile.phone}
                </ContactRow>
                <ContactRow icon={FaLocationDot}>{profile.location}</ContactRow>
                <ContactRow icon={FaGlobe} href={profile.website}>
                  {profile.website?.replace(/^https?:\/\//, '')}
                </ContactRow>
              </div>
              {!profile.email && !profile.phone && !profile.location && !profile.website && (
                <p className="mt-2 text-sm text-slate-400">Contact details will appear here.</p>
              )}
            </div>

            {specialties.length > 0 && (
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#0A1F44]">Expertise</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {specialties.map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#0F4ED8]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
