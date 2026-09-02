import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FaArrowRight, FaExternalLinkAlt, FaLightbulb, FaRocket, FaSearch } from 'react-icons/fa';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { resolveMediaUrl } from '../utils/mediaUrl';
import { DEFAULT_HERO } from '../utils/defaultImages';

const STAGE_LABELS = {
  idea: 'Idea',
  prototyping: 'Prototyping',
  development: 'In Development',
  beta: 'Beta',
  launched: 'Launched',
};

const STAGE_STYLES = {
  idea: 'bg-violet-100 text-violet-700',
  prototyping: 'bg-amber-100 text-amber-700',
  development: 'bg-sky-100 text-sky-700',
  beta: 'bg-emerald-100 text-emerald-700',
  launched: 'bg-[#0F4ED8]/10 text-[#0F4ED8]',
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
  };
}

function StageBadge({ stage }) {
  const label = STAGE_LABELS[stage] || stage || 'Idea';
  const style = STAGE_STYLES[stage] || STAGE_STYLES.idea;
  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${style}`}>
      {label}
    </span>
  );
}

export function StartupPage() {
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('');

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

      <section className="relative flex w-full items-center overflow-hidden bg-[#071426] lg:h-[450px]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px',
          }}
        />
        <div className="pointer-events-none absolute top-1/2 left-[25%] h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#45D0B5] opacity-[0.05] blur-[80px]" />

        <div className="container-custom relative z-10 grid h-full w-full items-center py-16 lg:grid-cols-2 lg:py-0">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            <nav className="mb-6 flex items-center gap-2 text-sm font-medium">
              <Link to="/" className="text-[#45D0B5] transition-colors hover:brightness-110">
                Home
              </Link>
              <span className="text-[#D8E5F2]/50">{'>'}</span>
              <span className="text-white">Start Up</span>
            </nav>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#45D0B5] px-4 py-1.5">
              <FaLightbulb className="text-[#45D0B5]" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#45D0B5]">
                Start Up Lab
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Ideas we&apos;re <span className="text-[#45D0B5]">building</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
              New concepts and in-progress products from the AppZ Makers team — where innovation
              meets real-world problem solving.
            </p>
          </motion.div>

          {featured ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mt-10 hidden lg:block"
            >
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-sm">
                <div className="aspect-[16/10] overflow-hidden bg-slate-800">
                  <img
                    src={featured.image || DEFAULT_HERO}
                    alt={featured.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <StageBadge stage={featured.stage} />
                    {featured.category ? (
                      <span className="text-xs font-semibold text-slate-300">{featured.category}</span>
                    ) : null}
                  </div>
                  <h2 className="text-xl font-bold text-white">{featured.title}</h2>
                  {featured.tagline ? (
                    <p className="mt-2 text-sm text-slate-300">{featured.tagline}</p>
                  ) : null}
                </div>
              </div>
            </motion.div>
          ) : null}
        </div>
      </section>

      <section className="section-padding bg-[#F8FAFC]">
        <div className="container-custom">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">
                Our pipeline
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#0A1F44] sm:text-3xl">
                Projects in progress
              </h2>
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
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center text-slate-500">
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
                  transition={{ delay: i * 0.04 }}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg shadow-primary-900/5 transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link to={`/startup/${item.slug}`} className="block">
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={item.image || DEFAULT_HERO}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      {item.is_featured ? (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#0F4ED8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                          <FaRocket className="text-[9px]" /> Featured
                        </span>
                      ) : null}
                    </div>
                    <div className="p-5">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <StageBadge stage={item.stage} />
                        {item.category ? (
                          <span className="text-xs font-medium text-slate-500">{item.category}</span>
                        ) : null}
                      </div>
                      <h3 className="text-lg font-bold text-[#0A1F44] group-hover:text-[#0F4ED8]">
                        {item.title}
                      </h3>
                      {item.tagline ? (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.tagline}</p>
                      ) : null}
                      {item.technology ? (
                        <p className="mt-3 text-xs font-medium text-slate-400">{item.technology}</p>
                      ) : null}
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0F4ED8]">
                        View project <FaArrowRight className="text-xs transition group-hover:translate-x-0.5" />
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
        <p className="text-slate-500">Startup project not found.</p>
        <Link to="/startup" className="mt-4 inline-block text-[#0F4ED8] font-semibold">
          Back to Start Up
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{item.title} | Start Up | AppZ Makers</title>
        {item.tagline ? <meta name="description" content={item.tagline} /> : null}
      </Helmet>

      <section className="section-padding bg-[#071426] text-white">
        <div className="container-custom">
          <nav className="mb-6 flex items-center gap-2 text-sm font-medium">
            <Link to="/" className="text-[#45D0B5] hover:brightness-110">
              Home
            </Link>
            <span className="text-white/40">{'>'}</span>
            <Link to="/startup" className="text-[#45D0B5] hover:brightness-110">
              Start Up
            </Link>
            <span className="text-white/40">{'>'}</span>
            <span className="text-white">{item.title}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                <StageBadge stage={item.stage} />
                {item.category ? (
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
                    {item.category}
                  </span>
                ) : null}
              </div>
              <h1 className="text-3xl font-extrabold sm:text-4xl lg:text-5xl">{item.title}</h1>
              {item.tagline ? (
                <p className="mt-4 text-lg text-slate-300">{item.tagline}</p>
              ) : null}
              <div className="mt-6 flex flex-wrap gap-3">
                {item.project_url ? (
                  <a
                    href={item.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0F4ED8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0D44BE]"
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
            <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
              <img
                src={item.image || DEFAULT_HERO}
                alt={item.title}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom max-w-3xl">
          {item.description ? (
            <div className="prose prose-slate max-w-none">
              <h2 className="text-xl font-bold text-[#0A1F44]">About this project</h2>
              <p className="mt-4 whitespace-pre-line text-slate-600 leading-relaxed">{item.description}</p>
            </div>
          ) : null}
          {item.technology ? (
            <div className="mt-8 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-6">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Technology</h3>
              <p className="mt-2 text-[#0A1F44] font-medium">{item.technology}</p>
            </div>
          ) : null}
          <Link
            to="/startup"
            className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-[#0F4ED8]"
          >
            ← Back to all projects
          </Link>
        </div>
      </section>
    </>
  );
}
