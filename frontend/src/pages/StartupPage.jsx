import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  FaArrowRight,
  FaExternalLinkAlt,
  FaRocket,
  FaSearch,
} from 'react-icons/fa';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import FormattedText from '../components/ui/FormattedText';
import { resolveMediaUrl } from '../utils/mediaUrl';
import { DEFAULT_HERO } from '../utils/defaultImages';
import { splitTechStack } from '../utils/textFormat';
import { homeApi } from '../api/services';
import { normalizePublicSettings } from '../api/mappers';

const STAGE_LABELS = {
  idea: 'Idea',
  prototyping: 'Prototyping',
  development: 'In Development',
  beta: 'Beta',
  launched: 'Launched',
};

const STAGE_STYLES = {
  idea: 'bg-slate-100 text-slate-700',
  prototyping: 'bg-amber-50 text-amber-800',
  development: 'bg-sky-50 text-sky-800',
  beta: 'bg-emerald-50 text-emerald-800',
  launched: 'bg-primary-50 text-primary-700',
};

function normalizeStartup(row) {
  if (!row) return null;
  return {
    ...row,
    tagline: row.tagline || row.short_description || '',
    image: resolveMediaUrl(row.image || row.cover_image || ''),
    project_url: row.project_url || row.projectUrl || '',
    demo_url: row.demo_url || row.demoUrl || '',
    is_featured: !!(row.is_featured ?? row.isFeatured),
    display_order: row.display_order ?? row.displayOrder ?? 0,
    technology: row.technology || '',
  };
}

function StageBadge({ stage }) {
  const label = STAGE_LABELS[stage] || stage || 'Idea';
  const style = STAGE_STYLES[stage] || STAGE_STYLES.idea;
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${style}`}>
      {label}
    </span>
  );
}

function TechChips({ technology, className = '' }) {
  const items = splitTechStack(technology);
  if (!items.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`.trim()}>
      {items.map((tech) => (
        <li
          key={tech}
          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
        >
          {tech}
        </li>
      ))}
    </ul>
  );
}

export function StartupPage() {
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('');
  const pipelineRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ['startups', search, stage],
    queryFn: () =>
      publicApi.getStartups({
        limit: 50,
        ...(search ? { search } : {}),
        ...(stage ? { stage } : {}),
      }),
  });

  const startups = useMemo(
    () => (data?.data || []).map(normalizeStartup).filter(Boolean),
    [data]
  );

  const featured = startups.find((s) => s.is_featured) || startups[0];
  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });
  const settings = normalizePublicSettings(settingsRes);
  const heroImage = resolveMediaUrl(settings?.pageBanners?.startups) || resolveMediaUrl(featured?.image);

  if (isLoading) return <PageLoader />;

  return (
    <>
      <Helmet>
        <title>Start Up | AppZ Makers</title>
        <meta
          name="description"
          content="Explore new ideas and in-progress products AppZ Makers is building — from concept to launch."
        />
      </Helmet>

      <section className="relative flex w-full items-center overflow-hidden bg-[#0c2e8a] lg:h-[450px]">
        {/* Decorative Chevron Pattern Background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px',
          }}
        />

        {/* Glow Effects */}
        <div className="pointer-events-none absolute top-1/2 left-[25%] h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#50d8af] opacity-[0.05] blur-[80px]" />

        <div className="container-custom relative z-10 grid h-full w-full items-center py-16 lg:grid-cols-2 lg:py-0">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            {/* Breadcrumb */}
            <nav className="mb-6 flex items-center gap-2 text-sm font-medium">
              <Link to="/" className="text-[#50d8af] transition-colors hover:brightness-110">
                Home
              </Link>
              <span className="text-[#D8E5F2]/50">{'>'}</span>
              <span className="text-[#FFFFFF]">Start Up</span>
            </nav>

            {/* Badge */}
            <div className="mb-6 inline-block rounded-full border border-[#50d8af] px-4 py-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#50d8af]">
                Start Up Lab
              </span>
            </div>

            {/* Title — same copy, matching About / Products / Case Studies typography */}
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-[#FFFFFF] sm:text-5xl lg:text-6xl">
              Ideas we&apos;re <span className="text-[#50d8af]">building</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#D8E5F2]">
              New concepts and in-progress products from the AppZ Makers team — where innovation
              meets real-world problem solving.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => pipelineRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#50d8af] px-6 py-3.5 text-sm font-bold text-[#0c2e8a] shadow-lg shadow-[#50d8af]/20 transition-all hover:-translate-y-0.5 hover:brightness-110"
              >
                Explore Projects <FaArrowRight className="text-xs" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Side - Image and angled shapes (About / Products pattern) */}
        <div className="absolute top-0 right-0 z-0 hidden h-full w-[55%] overflow-visible lg:block">
          <div
            className="absolute inset-0 z-10 bg-[#50d8af]"
            style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }}
          />
          <div
            className="absolute inset-0 z-10 bg-[#0c2e8a]"
            style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }}
          />
          <div
            className="absolute inset-0 z-20 bg-[#0c2e8a]"
            style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
          >
            {heroImage ? (
              <img
                src={heroImage}
                alt="AppZ Makers Start Up Lab"
                className="h-full w-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-[#0c2e8a]/20 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#0c2e8a]/50" />
          </div>
        </div>
      </section>

      <section ref={pipelineRef} className="section-padding bg-section">
        <div className="container-custom">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary-700">
                Our pipeline
              </p>
              <h2 className="mt-2 text-2xl font-bold text-primary-900 sm:text-3xl">
                Projects in progress
              </h2>
              <p className="mt-2 text-muted">
                From early concepts to live launches — follow what we&apos;re shipping next.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row lg:max-w-xl">
              <div className="relative flex-1">
                <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects…"
                  className="input-field !pl-9"
                />
              </div>
              <select
                className="input-field sm:max-w-[200px]"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
              >
                <option value="">All stages</option>
                {Object.entries(STAGE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {startups.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center text-muted">
              {search || stage
                ? 'No startup projects match your filters.'
                : 'Startup projects will appear here once published.'}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {startups.map((item, i) => (
                <motion.article
                  key={item.id || item.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(i * 0.04, 0.24) }}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-primary-900/5"
                >
                  <Link to={`/startup/${item.slug}`} className="flex h-full flex-col">
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={item.image || DEFAULT_HERO}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      {item.is_featured ? (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                          <FaRocket className="text-[9px]" /> Featured
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <StageBadge stage={item.stage} />
                        {item.category ? (
                          <span className="text-xs font-medium text-slate-500">{item.category}</span>
                        ) : null}
                      </div>
                      <h3 className="text-lg font-bold text-primary-900 transition group-hover:text-primary-700">
                        {item.title}
                      </h3>
                      {item.tagline ? (
                        <FormattedText
                          variant="short"
                          text={item.tagline}
                          className="mt-2 line-clamp-3 text-sm text-muted"
                          as="p"
                        />
                      ) : null}
                      <TechChips technology={item.technology} className="mt-4" />
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary-700">
                        View project
                        <FaArrowRight className="text-xs transition group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function StartupDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['startup', slug],
    queryFn: () => publicApi.getStartup(slug),
    enabled: !!slug,
  });

  if (isLoading) return <PageLoader />;
  const item = normalizeStartup(data?.data);
  if (!item) {
    return (
      <div className="section-padding text-center">
        <p className="text-muted">Startup project not found.</p>
        <Link to="/startup" className="mt-4 inline-block font-semibold text-primary-700">
          Back to Start Up
        </Link>
      </div>
    );
  }

  const techItems = splitTechStack(item.technology);

  return (
    <>
      <Helmet>
        <title>{item.title} | Start Up | AppZ Makers</title>
        {item.tagline ? <meta name="description" content={item.tagline} /> : null}
      </Helmet>

      <section className="relative overflow-hidden bg-[#0c2e8a] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px',
          }}
        />
        <div className="pointer-events-none absolute right-0 top-0 h-[420px] w-[420px] rounded-full bg-[#50d8af] opacity-[0.06] blur-[90px]" />

        <div className="container-custom relative z-10 py-14 lg:py-20">
          <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm font-medium">
            <Link to="/" className="text-[#50d8af] hover:brightness-110">
              Home
            </Link>
            <span className="text-white/40">{'>'}</span>
            <Link to="/startup" className="text-[#50d8af] hover:brightness-110">
              Start Up
            </Link>
            <span className="text-white/40">{'>'}</span>
            <span className="text-white/90">{item.title}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <StageBadge stage={item.stage} />
                {item.category ? (
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
                    {item.category}
                  </span>
                ) : null}
              </div>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {item.title}
              </h1>
              {item.tagline ? (
                <FormattedText
                  variant="short"
                  text={item.tagline}
                  className="mt-5 max-w-xl text-lg leading-relaxed text-[#D8E5F2]"
                  as="p"
                />
              ) : null}
              <div className="mt-8 flex flex-wrap gap-3">
                {item.project_url ? (
                  <a
                    href={item.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-700"
                  >
                    Visit project <FaExternalLinkAlt className="text-xs" />
                  </a>
                ) : null}
                {item.demo_url ? (
                  <a
                    href={item.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    View demo <FaExternalLinkAlt className="text-xs" />
                  </a>
                ) : null}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/30">
              <img
                src={item.image || DEFAULT_HERO}
                alt={item.title}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container-custom">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14">
            <article className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary-700">
                About this project
              </p>
              <h2 className="mt-2 text-2xl font-bold text-primary-900 sm:text-3xl">
                What we&apos;re building
              </h2>
              {item.description ? (
                <FormattedText
                  text={item.description}
                  className="mt-6 text-[1.05rem] text-slate-600 sm:text-lg"
                />
              ) : (
                <p className="mt-6 text-muted">
                  Project details will appear here once a description is added.
                </p>
              )}
            </article>

            <aside className="space-y-6">
              {techItems.length > 0 ? (
                <div className="rounded-2xl border border-line bg-section p-5 sm:p-6">
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                    Technology
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {techItems.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-primary-900 shadow-sm ring-1 ring-slate-100"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Stage
                </h3>
                <div className="mt-3">
                  <StageBadge stage={item.stage} />
                </div>
                {item.category ? (
                  <>
                    <h3 className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                      Category
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-primary-900">{item.category}</p>
                  </>
                ) : null}
              </div>
            </aside>
          </div>

          <div className="mx-auto mt-12 max-w-5xl border-t border-line pt-8">
            <Link
              to="/startup"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 transition hover:text-primary-800"
            >
              ← Back to all projects
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
