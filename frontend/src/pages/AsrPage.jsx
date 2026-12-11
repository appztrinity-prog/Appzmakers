import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaArrowLeft,
  FaArrowRight,
  FaHandHoldingHeart,
  FaImages,
  FaMagnifyingGlass,
  FaPlay,
  FaXmark,
  FaChevronLeft,
  FaChevronRight,
} from 'react-icons/fa6';
import { publicApi } from '../api/services';
import { resolveMediaUrl } from '../utils/mediaUrl';
import { PageLoader } from '../components/ui/Skeleton';
import DynamicIcon from '../components/ui/DynamicIcon';
import FormattedText from '../components/ui/FormattedText';
import YouTubeEmbed, { getYouTubeVideoId } from '../components/ui/YouTubeEmbed';

function AsrBanner({ src, title, tall = false }) {
  const [err, setErr] = useState(false);
  const resolved = resolveMediaUrl(src);

  if (resolved && !err) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-slate-900 ${
          tall ? 'h-64 sm:h-80 md:h-[420px]' : 'h-52 sm:h-56'
        }`}
      >
        <img
          src={resolved}
          alt={title}
          loading="lazy"
          onError={() => setErr(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c2e8a]/75 via-[#0c2e8a]/20 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0c2e8a] via-[#0c2e8a] to-emerald-600 ${
        tall ? 'h-64 sm:h-80 md:h-[400px]' : 'h-52 sm:h-56'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />
      <FaHandHoldingHeart className="text-6xl text-white/25" />
    </div>
  );
}

export function AsrPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['asr', 'public'],
    queryFn: () => publicApi.getAsrList({ limit: 50 }),
  });

  if (isLoading) return <PageLoader />;

  const list = data?.data || [];
  const filtered = list.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (item.title && item.title.toLowerCase().includes(q)) ||
      (item.shortDescription && item.shortDescription.toLowerCase().includes(q)) ||
      (item.short_description && item.short_description.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  });

  return (
    <>
      <Helmet>
        <title>AppZ Social Responsibility (ASR) | AppZ Makers</title>
        <meta
          name="description"
          content="Explore AppZ Social Responsibility (ASR) initiatives — community empowerment, education, sustainability, and social impact programs by AppZ Makers."
        />
      </Helmet>

      {/* Hero Header */}
      <section className="relative overflow-hidden bg-[#0c2e8a] py-20 text-white sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
        <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-primary-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-accent-400/25 blur-3xl" />

        <div className="container-custom relative z-10 px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-400/40 bg-accent-400/15 px-4 py-1.5 backdrop-blur-sm">
            <FaHandHoldingHeart className="text-xs text-accent-300" />
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-accent-200">
              ASR — AppZ Social Responsibility
            </span>
          </div>

          <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            AppZ Social Responsibility
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Empowering communities, nurturing digital talent, and building sustainable impact beyond technology.
          </p>

          {list.length > 0 && (
            <div className="mx-auto mt-8 max-w-md">
              <div className="relative">
                <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ASR initiatives..."
                  className="w-full rounded-2xl border border-white/15 bg-white/10 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-300 backdrop-blur-md outline-none transition focus:border-accent-400 focus:bg-white/15"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Initiatives Listing */}
      <section className="section-padding bg-[#F8FAFC] dark:bg-[#071124]">
        <div className="container-custom">
          {filtered.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm dark:border-slate-700 dark:bg-[#0e1a33]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-2xl text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <FaHandHoldingHeart />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                {search ? 'No initiatives match your search' : 'No ASR initiatives published yet'}
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {search
                  ? 'Try another keyword or clear the search bar.'
                  : 'AppZ Social Responsibility (ASR) initiatives will appear here once added from the admin dashboard.'}
              </p>
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item, idx) => {
                const slug = item.slug || String(item.id);
                const banner = item.bannerImage || item.banner_image;
                const shortDesc = item.shortDescription || item.short_description;
                const plainDesc = item.description
                  ? String(item.description).replace(/<[^>]*>/g, '').trim()
                  : '';
                const gallery = Array.isArray(item.images) ? item.images : [];
                const hasVideo = Boolean(getYouTubeVideoId(item.videoUrl || item.video_url));

                return (
                  <motion.div
                    key={item.id || `${slug}-${idx}`}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Link
                      to={`/asr/${slug}`}
                      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/10 dark:border-slate-700/80 dark:bg-[#0e1a33] dark:hover:border-accent-400/50"
                    >
                      <div className="relative">
                        <AsrBanner src={banner} title={item.title} />

                        {/* Media chips */}
                        <div className="absolute right-3 top-3 flex items-center gap-1.5">
                          {hasVideo && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-600/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm shadow">
                              <FaPlay className="text-[9px]" /> Video
                            </span>
                          )}
                          {gallery.length > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                              <FaImages className="text-[10px]" /> {gallery.length}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="relative flex flex-1 flex-col px-6 pb-6">
                        {/* Overlapping Icon */}
                        <div className="-mt-8 mb-4 flex items-end justify-between">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-100 bg-white p-2.5 text-[#0c2e8a] shadow-lg ring-4 ring-white dark:border-slate-700 dark:bg-[#132240] dark:text-accent-400 dark:ring-[#0e1a33]">
                            <DynamicIcon
                              name={item.icon || 'FaHandHoldingHeart'}
                              className="h-6 w-6"
                            />
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300">
                            ASR
                          </span>
                        </div>

                        <h3 className="text-xl font-extrabold text-[#0c2e8a] transition-colors group-hover:text-[#0c2e8a] dark:text-white dark:group-hover:text-accent-400">
                          {item.title}
                        </h3>

                        {shortDesc && (
                          <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200 line-clamp-2">
                            {shortDesc}
                          </p>
                        )}

                        {plainDesc && (
                          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-3">
                            {plainDesc}
                          </p>
                        )}

                        <div className="mt-auto pt-5">
                          <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-700/80">
                            <span className="text-xs font-bold uppercase tracking-wide text-[#0c2e8a] group-hover:underline dark:text-accent-400">
                              Read More
                            </span>
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[#0c2e8a] transition-all group-hover:translate-x-1 group-hover:bg-[#0c2e8a] group-hover:text-white dark:bg-slate-800 dark:text-accent-400 dark:group-hover:bg-accent-400 dark:group-hover:text-primary-900">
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
    </>
  );
}

export function AsrDetailPage() {
  const { slug } = useParams();
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['asr-detail', slug],
    queryFn: () => publicApi.getAsrBySlug(slug),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageLoader />;

  const item = data?.data || null;

  if (!item) {
    return (
      <section className="section-padding bg-[#F8FAFC] dark:bg-[#071124]">
        <div className="container-custom text-center">
          <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-[#0e1a33]">
            <FaHandHoldingHeart className="mx-auto text-4xl text-emerald-500" />
            <h1 className="mt-4 text-2xl font-bold text-[#0c2e8a] dark:text-white">
              ASR Initiative Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              This AppZ Social Responsibility initiative may have been moved or unpublished.
            </p>
            <Link
              to="/asr"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              <FaArrowLeft className="text-xs" /> Back to ASR
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const banner = item.bannerImage || item.banner_image;
  const shortDesc = item.shortDescription || item.short_description;
  const videoUrl = item.videoUrl || item.video_url;
  const gallery = (Array.isArray(item.images) ? item.images : [])
    .map((img) => resolveMediaUrl(img))
    .filter(Boolean);
  const hasVideo = Boolean(getYouTubeVideoId(videoUrl));

  return (
    <>
      <Helmet>
        <title>{item.title} | ASR — AppZ Makers</title>
        <meta
          name="description"
          content={
            shortDesc ||
            (item.description
              ? String(item.description).replace(/<[^>]*>/g, ' ').slice(0, 160)
              : `${item.title} — AppZ Social Responsibility (ASR)`)
          }
        />
      </Helmet>

      <section className="section-padding bg-[#F8FAFC] dark:bg-[#071124]">
        <div className="container-custom">
          <Link
            to="/asr"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0c2e8a] hover:underline dark:text-accent-400"
          >
            <FaArrowLeft className="text-xs" /> Back to AppZ Social Responsibility (ASR)
          </Link>

          <article className="mx-auto mt-6 max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-700/80 dark:bg-[#0e1a33] dark:shadow-black/40">
            {/* Banner Image */}
            <AsrBanner src={banner} title={item.title} tall />

            {/* Header & Overview */}
            <div className="relative px-6 pb-10 sm:px-10">
              <div className="-mt-10 mb-5 flex flex-wrap items-end justify-between gap-4 sm:-mt-12">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-slate-100 bg-white p-3.5 text-[#0c2e8a] shadow-xl ring-4 ring-white sm:h-24 sm:w-24 dark:border-slate-700 dark:bg-[#132240] dark:text-accent-400 dark:ring-[#0e1a33]">
                  <DynamicIcon
                    name={item.icon || 'FaHandHoldingHeart'}
                    className="h-10 w-10"
                  />
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <FaHandHoldingHeart className="text-xs" />
                  AppZ Social Responsibility (ASR)
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-[#0c2e8a] sm:text-4xl dark:text-white">
                {item.title}
              </h1>

              {shortDesc && (
                <p className="mt-3 text-base font-medium leading-relaxed text-slate-700 sm:text-lg dark:text-slate-200">
                  {shortDesc}
                </p>
              )}

              {/* Overview / Full Description FIRST */}
              {item.description && (
                <div className="mt-8 border-t border-slate-100 pt-7 dark:border-slate-700/80">
                  <h2 className="text-xl font-bold text-[#0c2e8a] dark:text-white">
                    Overview
                  </h2>
                  <FormattedText
                    className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 [&>p]:max-w-none"
                    text={item.description}
                  />
                </div>
              )}

              {/* YouTube Video Section (Compact Centered Size) */}
              {hasVideo && (
                <div className="mt-10 border-t border-slate-100 pt-8 dark:border-slate-700/80">
                  <h2 className="flex items-center gap-2 text-xl font-bold text-[#0c2e8a] dark:text-white">
                    <FaPlay className="text-sm text-red-500" />
                    Video Highlight
                  </h2>
                  <div className="mx-auto mt-5 max-w-2xl">
                    <YouTubeEmbed url={videoUrl} title={item.title} />
                  </div>
                </div>
              )}

              {/* Images Gallery */}
              {gallery.length > 0 && (
                <div className="mt-10 border-t border-slate-100 pt-8 dark:border-slate-700/80">
                  <h2 className="flex items-center gap-2 text-xl font-bold text-[#0c2e8a] dark:text-white">
                    <FaImages className="text-base text-[#0c2e8a] dark:text-accent-400" />
                    Gallery ({gallery.length})
                  </h2>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {gallery.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm transition-all hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
                      >
                        <img
                          src={imgUrl}
                          alt={`${item.title} gallery ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        </div>
      </section>

      {/* Gallery Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && gallery[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <FaXmark size={20} />
            </button>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
                  }}
                  aria-label="Previous image"
                  className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <FaChevronLeft />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % gallery.length);
                  }}
                  aria-label="Next image"
                  className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <FaChevronRight />
                </button>
              </>
            )}

            <img
              src={gallery[lightboxIdx]}
              alt={`${item.title} preview`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default AsrPage;
