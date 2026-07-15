import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { 
  FaUsers, FaClock, FaChevronLeft, 
  FaChevronRight, FaTimes, FaStar, FaExternalLinkAlt, FaGithub,
  FaProjectDiagram, FaServer, FaDatabase, FaMobileAlt,
  FaArrowRight, FaBuilding, FaBriefcase
} from 'react-icons/fa';
import {
  SiReact, SiNextdotjs, SiNodedotjs, SiExpress, SiLaravel, SiPhp, SiPython,
  SiSpringboot, SiMysql, SiMongodb, SiPostgresql, SiRedis, SiDocker,
  SiKubernetes, SiFlutter, SiFigma, SiGit, SiGithub, SiPostman
} from 'react-icons/si';
import { FaAws, FaJava } from 'react-icons/fa';
import { TbBrandAzure } from 'react-icons/tb';

// Map technologies to icons and colors
const techStack = [
  { name: 'React', icon: SiReact, color: '#61DAFB' },
  { name: 'Next.js', icon: SiNextdotjs, color: '#000000' },
  { name: 'Node.js', icon: SiNodedotjs, color: '#339933' },
  { name: 'Express', icon: SiExpress, color: '#000000' },
  { name: 'Laravel', icon: SiLaravel, color: '#FF2D20' },
  { name: 'PHP', icon: SiPhp, color: '#777BB4' },
  { name: 'Python', icon: SiPython, color: '#3776AB' },
  { name: 'Java', icon: FaJava, color: '#ED8B00' },
  { name: 'Spring Boot', icon: SiSpringboot, color: '#6DB33F' },
  { name: 'MySQL', icon: SiMysql, color: '#4479A1' },
  { name: 'MongoDB', icon: SiMongodb, color: '#47A248' },
  { name: 'PostgreSQL', icon: SiPostgresql, color: '#4169E1' },
  { name: 'Redis', icon: SiRedis, color: '#DC382D' },
  { name: 'AWS', icon: FaAws, color: '#FF9900' },
  { name: 'Azure', icon: TbBrandAzure, color: '#0078D4' },
  { name: 'Docker', icon: SiDocker, color: '#2496ED' },
  { name: 'Kubernetes', icon: SiKubernetes, color: '#326CE5' },
  { name: 'Flutter', icon: SiFlutter, color: '#02569B' },
  { name: 'React Native', icon: SiReact, color: '#61DAFB' },
  { name: 'Figma', icon: SiFigma, color: '#F24E1E' },
  { name: 'Git', icon: SiGit, color: '#F05032' },
  { name: 'GitHub', icon: SiGithub, color: '#181717' },
  { name: 'Postman', icon: SiPostman, color: '#FF6C37' },
];

export function CaseStudyDetailPage() {
  const { slug } = useParams();

  // Query case study detail by slug
  const { data: detailsData, isLoading } = useQuery({
    queryKey: ['case-study-details', slug],
    queryFn: () => publicApi.getCaseStudy(slug)
  });
  const cs = detailsData?.data;

  // Query all case studies for Related Projects
  const { data: listData } = useQuery({
    queryKey: ['case-studies-related'],
    queryFn: () => publicApi.getCaseStudies({ limit: 4 })
  });
  const relatedProjects = (listData?.data || []).filter(item => item.slug !== slug).slice(0, 3);

  // Gallery preview modal state
  const [previewIdx, setPreviewIdx] = useState(null);

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  if (isLoading) return <PageLoader />;
  if (!cs) {
    return (
      <div className="container-custom py-32 px-8 text-center max-w-[1280px]">
        <h2 className="text-2xl font-bold">Case Study Not Found</h2>
        <p className="text-slate-500 mt-2">The case study you are looking for does not exist or has been deleted.</p>
        <Link to="/case-studies" className="btn-primary mt-6">Back to Case Studies</Link>
      </div>
    );
  }

  // Parse Metrics JSON
  let metrics = [];
  if (cs.business_metrics) {
    try {
      metrics = typeof cs.business_metrics === 'string' ? JSON.parse(cs.business_metrics) : cs.business_metrics;
    } catch (e) {
      console.error('Error parsing business_metrics JSON', e);
    }
  }

  // Parse technology tags
  const technologies = cs.technology
    ? cs.technology.split(',').map(s => s.trim())
    : [];

  // Parse gallery image list
  const gallery = cs.gallery || [];

  // Parse lists with fallbacks
  const challengesList = cs.challenges_list
    ? (typeof cs.challenges_list === 'string' ? cs.challenges_list.split(',').map(s => s.trim()) : cs.challenges_list)
    : [
        'Manual processes and paper based records',
        'Long waiting times for patients',
        'Inefficient appointment management',
        'Lack of real-time reporting'
      ];

  const solutionsList = cs.solutions_list
    ? (typeof cs.solutions_list === 'string' ? cs.solutions_list.split(',').map(s => s.trim()) : cs.solutions_list)
    : [
        'Digitized entire hospital operations',
        'Online appointments & queue management',
        'Real-time dashboards & analytics',
        'Automated billing and reporting'
      ];

  const keyFeatures = cs.key_features
    ? (typeof cs.key_features === 'string' ? cs.key_features.split(',').map(s => s.trim()) : cs.key_features)
    : [
        'Multi-role Dashboard', 'Patient Management', 'Appointment System', 'Billing & Invoicing',
        'Inventory Management', 'Reports & Analytics', 'Real-time Notifications', 'Role Permissions',
        'Secure Authentication', 'API Integrations'
      ];

  const beforeList = cs.before_list
    ? (typeof cs.before_list === 'string' ? cs.before_list.split(',').map(s => s.trim()) : cs.before_list)
    : ['Manual Records', 'Long Waiting Time', 'Delayed Reports', 'High Operational Cost', 'Low Accuracy'];

  const afterList = cs.after_list
    ? (typeof cs.after_list === 'string' ? cs.after_list.split(',').map(s => s.trim()) : cs.after_list)
    : ['Digital Records', 'Real-time Service', 'Instant Reports', 'Reduced Costs', 'High Accuracy'];

  const handleNextImage = () => {
    if (previewIdx !== null && gallery.length > 0) {
      setPreviewIdx((prev) => (prev + 1) % gallery.length);
    }
  };

  const handlePrevImage = () => {
    if (previewIdx !== null && gallery.length > 0) {
      setPreviewIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
    }
  };

  return (
    <div className="bg-white text-slate-900 font-sans antialiased text-left">
      <Helmet>
        <title>{cs.seo_title || `${cs.title} Case Study | AppZ Makers`}</title>
        <meta name="description" content={cs.meta_description || cs.challenge?.slice(0, 160)} />
      </Helmet>

      {/* ==================================================
      HERO SECTION
      ================================================== */}
      <section className="relative overflow-hidden pt-32 pb-16 lg:pt-40 lg:pb-24 bg-gradient-to-b from-[#eef3ff]/60 to-white border-b border-slate-100">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap gap-2 items-center">
                <Link to="/case-studies" className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider hover:underline">
                  Case Studies
                </Link>
                <span className="text-slate-300 text-xs">/</span>
                <span className="px-2.5 py-0.5 bg-blue-50 text-[#1D4ED8] text-xs font-bold rounded-full">
                  {cs.industry}
                </span>
                {cs.service && (
                  <span className="px-2.5 py-0.5 bg-emerald-50 text-[#22C55E] text-xs font-bold rounded-full">
                    {cs.service}
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {cs.title}
              </h1>

              <p className="text-lg text-slate-600 font-normal leading-relaxed">
                {cs.outcome || "Dynamic cloud and mobile application transformation designed for maximum scalability."}
              </p>

              <div className="flex flex-wrap gap-4">
                {cs.project_url && (
                  <a 
                    href={cs.project_url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="px-6 py-3 rounded-[12px] text-sm font-bold text-white bg-[#1D4ED8] hover:bg-blue-800 transition-colors shadow-md inline-flex items-center gap-2 cursor-pointer"
                  >
                    View Live Website <FaExternalLinkAlt size={12} />
                  </a>
                )}
                {cs.github_url && (
                  <a 
                    href={cs.github_url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="px-6 py-3 rounded-[12px] text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm inline-flex items-center gap-2"
                  >
                    Repository <FaGithub size={14} />
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="rounded-[24px] overflow-hidden shadow-2xl border border-slate-100 bg-white relative">
                <img 
                  src={cs.hero_image || cs.thumbnail || "https://placehold.co/600x500/1D4ED8/white?text=Case+Study"} 
                  alt={cs.title} 
                  className="w-full h-80 lg:h-[420px] object-cover" 
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
      STATS NUMBERS ROW
      ================================================== */}
      <section className="py-8 bg-[#f8fafc] border-b border-slate-100">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="flex flex-wrap items-center justify-around gap-6 text-slate-800 text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                <FaBriefcase size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-950 leading-tight">250+</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Projects Delivered</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <FaBuilding size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-950 leading-tight">20+</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Industries Served</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                <FaUsers size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-950 leading-tight">500+</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Happy Clients</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 shrink-0">
                <FaStar size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-950 leading-tight">98%</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Client Satisfaction</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-sky-50 flex items-center justify-center text-sky-600 shrink-0">
                <FaClock size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-950 leading-tight">45 Days</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Avg Delivery Time</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
      CONTENT LAYOUT
      ================================================== */}
      <section className="py-20 bg-white">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px] space-y-16">
          
          {/* Section A: Challenges & Solutions VS Key Features (2-column layout) */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Challenges & Solutions */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-8">
                {/* Challenges Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900 border-l-4 border-red-500 pl-3 uppercase tracking-wider text-sm">
                    Challenges Faced
                  </h3>
                  <ul className="space-y-3.5">
                    {challengesList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-slate-600 text-sm leading-relaxed">
                        <span className="text-red-500 font-bold shrink-0 bg-red-50 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">
                          ✕
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Solutions Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900 border-l-4 border-emerald-500 pl-3 uppercase tracking-wider text-sm">
                    Solutions Implemented
                  </h3>
                  <ul className="space-y-3.5">
                    {solutionsList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-slate-600 text-sm leading-relaxed">
                        <span className="text-emerald-500 font-bold shrink-0 bg-emerald-50 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">
                          ✓
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Key Features Delivered */}
            <div className="lg:col-span-5 bg-[#f8fafc]/55 rounded-3xl border border-slate-100 p-8 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 border-l-4 border-blue-600 pl-3 uppercase tracking-wider text-sm mb-6">
                  Key Features Delivered
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {keyFeatures.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-white px-3.5 py-3 rounded-xl border border-slate-100 shadow-sm hover:-translate-y-0.5 transition-all">
                      <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs shrink-0 font-bold">
                        ✓
                      </span>
                      <span className="text-xs font-semibold text-slate-700 truncate">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technologies chip cloud embedded */}
              {technologies.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-200/60">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-3">
                    Technologies Leveraged
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {technologies.map((t, idx) => {
                      const techObj = techStack.find(item => item.name.toLowerCase() === t.toLowerCase().trim());
                      const IconComp = techObj?.icon;
                      return (
                        <span 
                          key={idx} 
                          className="px-2.5 py-1 bg-white text-slate-600 text-xs font-semibold rounded-[8px] border border-slate-100 shadow-sm inline-flex items-center gap-1.5 hover:-translate-y-0.5 transition-transform"
                        >
                          {IconComp && <IconComp className="text-sm" style={{ color: techObj.color }} />}
                          {t}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section B: Before vs After VS Business Results */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Before vs After */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm hover:shadow-md transition-all">
              <h3 className="text-lg font-black text-slate-900 border-l-4 border-slate-700 pl-3 uppercase tracking-wider text-sm mb-6">
                Before vs After
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {/* Before Panel */}
                <div className="bg-red-50/40 border border-red-100/50 rounded-2xl p-5 space-y-4">
                  <span className="text-red-700 font-black text-xs uppercase tracking-wider block border-b border-red-100 pb-2">
                    Before AppZ
                  </span>
                  <ul className="space-y-3">
                    {beforeList.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-xs text-slate-600 font-semibold">
                        <span className="text-red-500 font-bold shrink-0">✕</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* After Panel */}
                <div className="bg-emerald-50/40 border border-emerald-100/50 rounded-2xl p-5 space-y-4">
                  <span className="text-emerald-700 font-black text-xs uppercase tracking-wider block border-b border-emerald-100 pb-2">
                    After AppZ
                  </span>
                  <ul className="space-y-3">
                    {afterList.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-xs text-slate-600 font-semibold">
                        <span className="text-emerald-500 font-bold shrink-0">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Business Results */}
            <div className="lg:col-span-6 bg-[#f8fafc]/55 border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all flex flex-col justify-center">
              <h3 className="text-lg font-black text-slate-900 border-l-4 border-emerald-500 pl-3 uppercase tracking-wider text-sm mb-4">
                Business Results & KPIs
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {metrics.map((metric, idx) => (
                  <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all hover:-translate-y-0.5">
                    <span className="text-2xl sm:text-3xl font-extrabold text-emerald-500 tracking-tight leading-none">
                      {metric.value}
                    </span>
                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block mt-3.5 leading-tight">
                      {metric.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section C: System Architecture Description */}
          {cs.architecture && (
            <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FaProjectDiagram size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 leading-tight">System Architecture</h3>
                  <span className="text-xs text-slate-400 font-semibold block mt-0.5">Scalable server-side configurations & workflow layout</span>
                </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                {cs.architecture}
              </p>
              
              {/* Dynamic architecture diagram layout */}
              <div className="bg-[#f8fafc] border border-slate-200/60 p-6 rounded-[24px] grid grid-cols-1 md:grid-cols-4 gap-4 items-center text-center">
                <div className="bg-white p-4 rounded-[16px] shadow-sm border border-slate-100">
                  <FaMobileAlt className="text-3xl text-blue-600 mx-auto mb-2" />
                  <span className="font-bold block text-xs">Client Layer</span>
                  <span className="text-[10px] text-slate-400">React, Next.js / Flutter</span>
                </div>
                <div className="hidden md:block text-slate-300">➔</div>
                <div className="bg-white p-4 rounded-[16px] shadow-sm border border-slate-100">
                  <FaServer className="text-3xl text-emerald-500 mx-auto mb-2" />
                  <span className="font-bold block text-xs">API Gateway</span>
                  <span className="text-[10px] text-slate-400">Node / Express / Django</span>
                </div>
                <div className="hidden md:block text-slate-300">➔</div>
                <div className="bg-white p-4 rounded-[16px] shadow-sm border border-slate-100 md:col-span-2 md:mx-auto md:w-48">
                  <FaDatabase className="text-3xl text-amber-500 mx-auto mb-2" />
                  <span className="font-bold block text-xs">Database Cache</span>
                  <span className="text-[10px] text-slate-400">Postgres, Redis / Mongo</span>
                </div>
              </div>
            </div>
          )}

          {/* Section D: Gallery Section */}
          {gallery.length > 0 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-extrabold text-slate-900">Project Screenshots</h3>
                <span className="text-xs text-slate-400 font-semibold">Click images to expand gallery view</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {gallery.map((img, idx) => (
                  <div 
                    key={img.id || idx} 
                    onClick={() => setPreviewIdx(idx)}
                    className="group relative h-48 overflow-hidden rounded-[20px] border border-slate-100 shadow-sm cursor-pointer bg-slate-50"
                  >
                    <img src={img.image_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="px-3 py-1.5 bg-white/90 backdrop-blur rounded-[8px] text-xs font-bold text-slate-800 shadow-sm">
                        View Frame
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section E: Client Profile / Testimonial card */}
          {cs.client_review && (
            <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 relative overflow-hidden shadow-xl text-left">
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl"></div>
              
              <div className="space-y-4 max-w-4xl">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FaStar key={i} className="text-amber-400 text-base" />
                  ))}
                </div>
                <p className="text-slate-200 text-lg italic leading-relaxed">
                  &ldquo;{cs.client_review}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-6 border-t border-white/10 mt-6">
                  {cs.client_logo && (
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center p-1 border border-slate-800 shrink-0">
                      <img src={cs.client_logo} alt="" className="max-h-full max-w-full object-contain" />
                    </div>
                  )}
                  <div>
                    <h5 className="font-bold text-white text-base leading-tight">{cs.client_name}</h5>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mt-0.5">
                      {cs.client_position}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section F: Related Projects List */}
          {relatedProjects.length > 0 && (
            <div className="space-y-6 text-left">
              <h4 className="font-extrabold text-slate-900 text-xl">Related Case Studies</h4>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedProjects.map((proj) => (
                  <Link 
                    key={proj.id} 
                    to={`/case-studies/${proj.slug}`} 
                    className="group bg-white hover:bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-2xl overflow-hidden transition-all shadow-sm hover:shadow-md flex flex-col h-full hover:-translate-y-1"
                  >
                    <div className="relative h-44 overflow-hidden bg-slate-50 shrink-0">
                      <img src={proj.thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
                      <span className="absolute top-3 right-3 px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-md">
                        {proj.industry}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <h5 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-base line-clamp-2 leading-snug">
                        {proj.title}
                      </h5>
                      <span className="text-[11px] text-slate-400 font-bold block mt-4 uppercase tracking-wider inline-flex items-center gap-1">
                        Read Case Study <FaArrowRight size={8} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================================================
      CTA BANNER
      ================================================== */}
      <section className="py-12 bg-slate-50 border-t border-slate-100">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="flex flex-wrap justify-between items-center gap-6 bg-gradient-to-r from-blue-900 to-indigo-950 p-8 sm:p-12 rounded-[24px] text-white shadow-lg text-left">
            <div className="space-y-2 max-w-xl">
              <h3 className="text-2xl font-bold">Have a Project in Mind?</h3>
              <p className="text-slate-300 text-sm">Let’s discuss how AppZ Makers can transform your workflows and scale your architecture.</p>
            </div>
            <div className="flex gap-3">
              <Link to="/project-enquiry" className="px-5 py-3 bg-white text-slate-900 hover:bg-slate-100 font-bold rounded-[10px] text-xs shadow transition-colors">
                Book Consultation
              </Link>
              <Link to="/contact" className="px-5 py-3 bg-[#1D4ED8] text-white hover:bg-blue-800 font-bold rounded-[10px] text-xs shadow border border-blue-500 transition-colors">
                Get In Touch
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
      IMAGE EXPAND PREVIEW MODAL
      ================================================== */}
      {previewIdx !== null && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setPreviewIdx(null)}
        >
          {/* Close button */}
          <button 
            onClick={() => setPreviewIdx(null)}
            className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors cursor-pointer"
            aria-label="Close Preview"
          >
            <FaTimes size={16} />
          </button>

          {/* Left Arrow */}
          {gallery.length > 1 && (
            <button 
              onClick={(e) => { e.stopPropagation(); handlePrevImage(); }}
              className="absolute left-6 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors cursor-pointer"
              aria-label="Previous Image"
            >
              <FaChevronLeft size={16} />
            </button>
          )}

          {/* Expanded Image */}
          <div 
            className="relative max-w-4xl max-h-[80vh] bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={gallery[previewIdx].image_url} 
              alt={gallery[previewIdx].caption || ""} 
              className="w-full max-h-[75vh] object-contain mx-auto"
            />
            {gallery[previewIdx].caption && (
              <div className="p-4 bg-slate-50 border-t border-slate-100 text-left">
                <p className="text-slate-800 font-bold text-sm">{gallery[previewIdx].caption}</p>
              </div>
            )}
          </div>

          {/* Right Arrow */}
          {gallery.length > 1 && (
            <button 
              onClick={(e) => { e.stopPropagation(); handleNextImage(); }}
              className="absolute right-6 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors cursor-pointer"
              aria-label="Next Image"
            >
              <FaChevronRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
