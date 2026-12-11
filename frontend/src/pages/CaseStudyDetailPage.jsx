import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  FaArrowRight,
  FaBuilding,
  FaClock,
  FaExternalLinkAlt,
  FaGithub,
  FaStar,
  FaTimes,
  FaUsers,
  FaChevronLeft,
  FaChevronRight,
} from 'react-icons/fa';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import FormattedText from '../components/ui/FormattedText';
import YouTubeEmbed, { getYouTubeVideoId } from '../components/ui/YouTubeEmbed';
import { DEFAULT_HERO, DEFAULT_LOGO } from '../utils/defaultImages';

export function CaseStudyDetailPage() {
  const { slug } = useParams();
  const [previewIdx, setPreviewIdx] = useState(null);

  const { data: detailsData, isLoading } = useQuery({
    queryKey: ['case-study-details', slug],
    queryFn: () => publicApi.getCaseStudy(slug),
    enabled: !!slug,
  });
  const cs = detailsData?.data;

  const { data: listData } = useQuery({
    queryKey: ['case-studies-related'],
    queryFn: () => publicApi.getCaseStudies({ limit: 8, status: 'published' }),
  });

  const relatedProjects = useMemo(
    () => (listData?.data || []).filter((item) => item.slug !== slug).slice(0, 3),
    [listData, slug]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  if (isLoading) return <PageLoader />;

  if (!cs) {
    return (
      <div className="container-custom max-w-[1280px] px-8 py-32 text-center">
        <h2 className="text-2xl font-bold">Case Study Not Found</h2>
        <p className="mt-2 text-slate-500">This case study does not exist or is not published.</p>
        <Link to="/case-studies" className="btn-primary mt-6">
          Back to Case Studies
        </Link>
      </div>
    );
  }

  const metrics = Array.isArray(cs.business_metrics) ? cs.business_metrics : [];
  const technologies = cs.technologies?.length
    ? cs.technologies
    : cs.technology
      ? String(cs.technology).split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  const gallery = (cs.gallery || []).map((g) => g.image_url || g).filter(Boolean);
  const challengesList = cs.challenges_list || [];
  const solutionsList = cs.solutions_list || [];
  const keyFeatures = cs.key_features || [];
  const beforeList = cs.before_list || [];
  const afterList = cs.after_list || [];
  const hero = cs.hero_image || cs.thumbnail || DEFAULT_HERO;

  return (
    <>
      <Helmet>
        <title>{cs.seo_title || `${cs.title} | Case Study | AppZ Makers`}</title>
        <meta name="description" content={cs.meta_description || cs.short_description || ''} />
      </Helmet>

      <section className="relative overflow-hidden bg-primary-900 py-16 md:py-24">
        <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/95 to-primary-800/80" />
        <div className="container-custom relative z-10">
          <Link to="/case-studies" className="text-sm font-semibold text-white/70 hover:text-white">
            ← All Case Studies
          </Link>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide">
            {cs.industry && <span className="rounded-full bg-white/15 px-3 py-1 text-white">{cs.industry}</span>}
            {cs.service && <span className="rounded-full bg-accent-500/20 px-3 py-1 text-accent-200">{cs.service}</span>}
          </div>
          <h1 className="mt-4 max-w-4xl text-3xl font-extrabold text-white md:text-5xl">{cs.title}</h1>
          {cs.short_description && (
            <FormattedText
              as="p"
              variant="short"
              className="mt-4 max-w-3xl text-lg text-white/75"
              text={cs.short_description}
            />
          )}
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/70">
            {cs.client_name && (
              <span className="inline-flex items-center gap-2">
                <FaBuilding /> {cs.client_name}
              </span>
            )}
            {cs.duration && (
              <span className="inline-flex items-center gap-2">
                <FaClock /> {cs.duration}
              </span>
            )}
            {cs.team_size && (
              <span className="inline-flex items-center gap-2">
                <FaUsers /> Team of {cs.team_size}
              </span>
            )}
            {cs.country && <span>{cs.country}</span>}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {cs.project_url && (
              <a href={cs.project_url} target="_blank" rel="noopener noreferrer" className="btn-accent">
                Visit Project <FaExternalLinkAlt className="text-xs" />
              </a>
            )}
            {cs.github_url && (
              <a href={cs.github_url} target="_blank" rel="noopener noreferrer" className="btn-ghost-light">
                <FaGithub /> GitHub
              </a>
            )}
          </div>
        </div>
      </section>

      {metrics.length > 0 && (
        <section className="border-b border-slate-100 bg-white py-10">
          <div className="container-custom grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((m) => (
              <div key={`${m.label}-${m.value}`} className="rounded-2xl bg-canvas px-5 py-6 text-center">
                <p className="text-3xl font-extrabold text-primary-700">{m.value}</p>
                <p className="mt-1 text-sm font-medium text-slate-500">{m.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section-padding">
        <div className="container-custom grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          {cs.video_url || cs.videoUrl ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Video Walkthrough
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-primary-900 dark:text-white">
                    Project Video Demo
                  </h2>
                </div>
              </div>
              <YouTubeEmbed
                url={cs.video_url || cs.videoUrl}
                title={`${cs.title} Video Walkthrough`}
              />
            </div>
          ) : null}

          <div className="space-y-10">
            {cs.challenge && (
              <div>
                <h2 className="text-2xl font-extrabold text-primary-900">The Challenge</h2>
                <FormattedText
                  className="mt-3 text-slate-600"
                  text={cs.challenge}
                />
                {challengesList.length > 0 && (
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
                    {challengesList.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {cs.solution && (
              <div>
                <h2 className="text-2xl font-extrabold text-primary-900">The Solution</h2>
                <FormattedText
                  className="mt-3 text-slate-600"
                  text={cs.solution}
                />
                {solutionsList.length > 0 && (
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
                    {solutionsList.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {cs.implementation && (
              <div>
                <h2 className="text-2xl font-extrabold text-primary-900">Implementation</h2>
                <FormattedText
                  className="mt-3 text-slate-600"
                  text={cs.implementation}
                />
              </div>
            )}

            {cs.outcome && (
              <div>
                <h2 className="text-2xl font-extrabold text-primary-900">Results</h2>
                <FormattedText
                  className="mt-3 text-slate-600"
                  text={cs.outcome}
                />
              </div>
            )}

            {keyFeatures.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold text-primary-900">Key Features</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {keyFeatures.map((feature) => (
                    <div key={feature} className="rounded-xl border border-[#E8EEF8] bg-white px-4 py-3 text-sm font-semibold text-primary-900">
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(beforeList.length > 0 || afterList.length > 0) && (
              <div className="grid gap-4 md:grid-cols-2">
                {beforeList.length > 0 && (
                  <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5">
                    <h3 className="font-bold text-rose-700">Before</h3>
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                      {beforeList.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                )}
                {afterList.length > 0 && (
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
                    <h3 className="font-bold text-emerald-700">After</h3>
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                      {afterList.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {cs.architecture && (
              <div>
                <h2 className="text-2xl font-extrabold text-primary-900">Architecture</h2>
                <FormattedText
                  className="mt-3 text-slate-600"
                  text={cs.architecture}
                />
              </div>
            )}

            {gallery.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold text-primary-900">Gallery</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {gallery.map((src, idx) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setPreviewIdx(idx)}
                      className="overflow-hidden rounded-2xl border border-[#E8EEF8]"
                    >
                      <img src={src} alt="" className="aspect-[16/10] w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            {technologies.length > 0 && (
              <div className="rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">Tech Stack</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {technologies.map((tech) => (
                    <span key={tech} className="rounded-lg bg-canvas px-3 py-1.5 text-xs font-semibold text-primary-800">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(cs.client_review || cs.client_name) && (
              <div className="rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">Client</h3>
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={cs.client_logo || DEFAULT_LOGO}
                    alt=""
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-bold text-primary-900">{cs.client_name}</p>
                    {cs.client_position && <p className="text-xs text-slate-500">{cs.client_position}</p>}
                  </div>
                </div>
                {cs.client_review && (
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    <FaStar className="mr-1 inline text-amber-400" />
                    “{cs.client_review}”
                  </p>
                )}
              </div>
            )}

            {relatedProjects.length > 0 && (
              <div className="rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">Related Projects</h3>
                <ul className="mt-3 space-y-3">
                  {relatedProjects.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={`/case-studies/${item.slug}`}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50"
                      >
                        <span className="line-clamp-1">{item.title}</span>
                        <FaArrowRight className="shrink-0 text-[10px]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      {previewIdx !== null && gallery[previewIdx] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <button type="button" className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white" onClick={() => setPreviewIdx(null)}>
            <FaTimes />
          </button>
          <button
            type="button"
            className="absolute left-4 rounded-full bg-white/10 p-3 text-white"
            onClick={() => setPreviewIdx((i) => (i === 0 ? gallery.length - 1 : i - 1))}
          >
            <FaChevronLeft />
          </button>
          <img src={gallery[previewIdx]} alt="" className="max-h-[85vh] max-w-full rounded-xl object-contain" />
          <button
            type="button"
            className="absolute right-4 rounded-full bg-white/10 p-3 text-white md:right-16"
            onClick={() => setPreviewIdx((i) => (i === gallery.length - 1 ? 0 : i + 1))}
          >
            <FaChevronRight />
          </button>
        </div>
      )}
    </>
  );
}

export default CaseStudyDetailPage;
