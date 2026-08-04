import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUsers, FaClock, FaChevronLeft, FaPlus, FaCode,
  FaChevronRight, FaTimes, FaStar, FaExternalLinkAlt, FaGithub,
  FaArrowRight, FaMapMarkerAlt, FaCalendarCheck, FaBriefcase, FaQuoteLeft,
  FaRegUser, FaHeartbeat, FaGlobe, FaRegCalendarAlt, FaUserFriends, FaRegFlag,
  FaRegStar, FaChartBar, FaDollarSign, FaBullseye, FaClipboardList, FaRegClock, FaRegLightbulb, FaCheckCircle, FaServer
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

  const { data: detailsData, isLoading } = useQuery({
    queryKey: ['case-study-details', slug],
    queryFn: () => publicApi.getCaseStudy(slug)
  });
  const cs = detailsData?.data;

  const { data: listData } = useQuery({
    queryKey: ['case-studies-related'],
    queryFn: () => publicApi.getCaseStudies({ limit: 4 })
  });
  const relatedProjects = (listData?.data || []).filter(item => item.slug !== slug).slice(0, 3);

  const [previewIdx, setPreviewIdx] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  if (isLoading) return <PageLoader />;
  if (!cs) {
    return (
      <div className="container-custom py-32 px-8 text-center max-w-[1280px]">
        <h2 className="text-3xl font-extrabold text-slate-900">Case Study Not Found</h2>
        <p className="text-slate-500 mt-4 text-lg">The case study you are looking for does not exist or has been removed.</p>
        <Link to="/case-studies" className="mt-8 inline-block px-8 py-4 bg-[#1D4ED8] text-white font-bold rounded-xl shadow-lg">Back to Case Studies</Link>
      </div>
    );
  }

  // Parsers
  let metrics = [];
  if (cs.business_metrics) {
    try {
      metrics = typeof cs.business_metrics === 'string' ? JSON.parse(cs.business_metrics) : cs.business_metrics;
    } catch (e) {
      console.error('Error parsing business_metrics JSON', e);
    }
  }

  const technologies = cs.technology ? cs.technology.split(',').map(s => s.trim()) : [];
  
  // Use gallery images or generate placeholders if empty for demonstration
  let gallery = cs.gallery || [];
  if (gallery.length === 0 && cs.gallery_images) {
    const urls = cs.gallery_images.split(',').map(u => u.trim());
    gallery = urls.map((url, idx) => ({ id: idx, image_url: url, caption: 'Screenshot ' + (idx + 1) }));
  }

  const keyFeatures = cs.key_features 
    ? (typeof cs.key_features === 'string' ? cs.key_features.split(',').map(s => s.trim()) : cs.key_features)
    : [];

  const handleNextImage = () => {
    if (previewIdx !== null && gallery.length > 0) setPreviewIdx((prev) => (prev + 1) % gallery.length);
  };

  const handlePrevImage = () => {
    if (previewIdx !== null && gallery.length > 0) setPreviewIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  return (
    <div className="bg-[#FAFAFA] text-slate-900 font-sans antialiased selection:bg-[#1D4ED8] selection:text-white pb-20">
      <Helmet>
        <title>{cs.seo_title || `${cs.title} | AppZ Makers Case Study`}</title>
        <meta name="description" content={cs.meta_description || cs.challenge?.slice(0, 160)} />
        {cs.seo_keywords && <meta name="keywords" content={cs.seo_keywords} />}
      </Helmet>

      {/* ==================================================
      1. HERO BANNER
      ================================================== */}
      <section className="relative pt-32 pb-24 lg:pt-40 lg:pb-28 overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e40af] to-[#2563eb] text-white">
        {/* Background Effects matching image */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
        <div className="absolute top-1/4 left-10 text-white/10 text-6xl rotate-45 blur-[2px]"><FaPlus /></div>
        <div className="absolute top-1/3 right-1/4 text-white/10 text-4xl rotate-12 blur-[1px]"><FaPlus /></div>
        <div className="absolute bottom-1/4 right-10 text-white/10 text-8xl -rotate-12 blur-[3px]"><FaPlus /></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-l from-[#3b82f6]/20 to-transparent rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 border-[1px] border-white/5"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-[#1d4ed8]/30 to-transparent rounded-full blur-[120px] translate-y-1/3 -translate-x-1/4"></div>
        
        {/* Abstract wavy lines */}
        <div className="absolute inset-y-0 right-0 w-1/3 opacity-20 pointer-events-none hidden lg:block">
           <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full stroke-white/40 fill-none" strokeWidth="0.5">
              <path d="M50 0 C 20 40, 80 60, 50 100" />
              <path d="M60 0 C 30 40, 90 60, 60 100" />
              <path d="M70 0 C 40 40, 100 60, 70 100" />
              <path d="M80 0 C 50 40, 110 60, 80 100" />
           </svg>
        </div>

        <div className="container-custom px-6 sm:px-8 max-w-[1100px] relative z-10">
          
          {/* Back Button */}
          <Link to="/case-studies" className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest mb-10 sm:mb-12 hover:-translate-x-1 duration-300">
            <FaChevronLeft /> Back to Case Studies
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="space-y-6 text-center"
          >
            <div className="flex justify-center items-center gap-4 flex-wrap mb-2">
              <span className="px-5 py-2 bg-white/10 hover:bg-white/20 transition cursor-default backdrop-blur-md border border-white/10 text-white text-[11px] font-bold uppercase tracking-[0.15em] rounded-full flex items-center gap-2">
                <FaPlus className="text-white/70 text-xs" /> {cs.industry}
              </span>
              <span className="px-5 py-2 bg-[#22C55E] hover:bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)] transition cursor-default text-white text-[11px] font-bold uppercase tracking-[0.15em] rounded-full flex items-center gap-2">
                <FaCode className="text-white text-xs" /> {cs.service}
              </span>
            </div>
            
            <h1 className="text-[40px] sm:text-[56px] lg:text-[72px] font-extrabold leading-[1.05] tracking-tight">
              {cs.title}
            </h1>
            
            <p className="text-lg sm:text-xl text-blue-100/90 max-w-4xl mx-auto leading-relaxed pt-2">
              {cs.outcome || cs.short_description || "A complete digital transformation story."}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ==================================================
      2. OVERLAPPING PROJECT OVERVIEW
      ================================================== */}
      <section className="relative z-20 px-6 sm:px-8 max-w-[1200px] mx-auto -mt-16 lg:-mt-20 mb-8">
        <div className="bg-white rounded-[32px] shadow-[0_30px_60px_rgba(0,0,0,0.08)] p-6 sm:p-8 border border-slate-100">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-y-8 gap-x-6 text-center">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#1D4ED8] flex items-center justify-center mx-auto text-lg"><FaRegUser /></div>
              <div>
                 <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Client</div>
                 <div className="font-extrabold text-slate-900">{cs.client_name || cs.project_name}</div>
              </div>
            </div>
            <div className="space-y-3 relative before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-[1px] before:h-12 before:bg-slate-100 hidden sm:block">
              <div className="w-12 h-12 rounded-full bg-green-50 text-[#22C55E] flex items-center justify-center mx-auto text-lg"><FaHeartbeat /></div>
              <div>
                 <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Industry</div>
                 <div className="font-extrabold text-slate-900">{cs.industry}</div>
              </div>
            </div>
            <div className="space-y-3 relative before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-[1px] before:h-12 before:bg-slate-100 hidden md:block">
              <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto text-lg"><FaGlobe /></div>
              <div>
                 <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Country</div>
                 <div className="font-extrabold text-slate-900">{cs.country || 'Global'}</div>
              </div>
            </div>
            <div className="space-y-3 relative before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-[1px] before:h-12 before:bg-slate-100 hidden lg:block">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-400 flex items-center justify-center mx-auto text-lg"><FaRegCalendarAlt /></div>
              <div>
                 <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Duration</div>
                 <div className="font-extrabold text-slate-900">{cs.duration || 'N/A'}</div>
              </div>
            </div>
            <div className="space-y-3 relative before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-[1px] before:h-12 before:bg-slate-100 hidden lg:block">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto text-lg"><FaUserFriends /></div>
              <div>
                 <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Team Size</div>
                 <div className="font-extrabold text-slate-900">{cs.team_size ? `${cs.team_size} Members` : 'N/A'}</div>
              </div>
            </div>
            <div className="space-y-3 relative before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-[1px] before:h-12 before:bg-slate-100 hidden lg:block">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mx-auto text-lg"><FaRegFlag /></div>
              <div>
                 <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Completion</div>
                 <div className="font-extrabold text-slate-900">{cs.completion_date ? new Date(cs.completion_date).getFullYear() : 'N/A'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
      2.5 PROJECT IMPACT (4 Cards matching screenshot)
      ================================================== */}
      {metrics && metrics.length > 0 && (
        <section className="relative z-10 px-6 sm:px-8 max-w-[1200px] mx-auto mb-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900">Project Impact at a Glance</h2>
            <div className="w-10 h-1 bg-[#22C55E] mx-auto mt-4 rounded-full"></div>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            {metrics.slice(0, 4).map((metric, idx) => {
              // Cycle through 4 color/icon profiles for the cards
              const profiles = [
                { bg: 'bg-blue-50', text: 'text-blue-500', pillBg: 'bg-blue-50', pillText: 'text-blue-600', icon: <FaUserFriends /> },
                { bg: 'bg-green-50', text: 'text-[#22C55E]', pillBg: 'bg-green-50', pillText: 'text-green-700', icon: <FaRegStar /> },
                { bg: 'bg-purple-50', text: 'text-purple-500', pillBg: 'bg-purple-50', pillText: 'text-purple-600', icon: <FaChartBar /> },
                { bg: 'bg-orange-50', text: 'text-orange-500', pillBg: 'bg-orange-50', pillText: 'text-orange-700', icon: <FaDollarSign /> },
              ];
              const p = profiles[idx % profiles.length];
              
              return (
                <div key={idx} className="flex-1 min-w-[280px] max-w-[320px] bg-white rounded-3xl p-6 sm:p-8 shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-slate-50 flex items-center gap-5 hover:-translate-y-1 transition-transform duration-300">
                  <div className={`w-14 h-14 rounded-full ${p.bg} ${p.text} flex items-center justify-center text-2xl shrink-0`}>
                    {p.icon}
                  </div>
                  <div>
                    <div className={`text-3xl font-black ${p.text} mb-1`}>{metric.value}</div>
                    <div className="text-sm font-bold text-slate-900 mb-2 leading-tight">{metric.title}</div>
                    <div className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold ${p.pillBg} ${p.pillText}`}>
                      {metric.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================================================
      3. BUSINESS CHALLENGE
      ================================================== */}
      <section className="pt-8 pb-20 lg:pt-10 lg:pb-24">
        <div className="container-custom px-6 sm:px-8 max-w-[1200px] mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-[32px] border border-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.03)] p-8 sm:p-12"
          >
            <div className="flex flex-col md:flex-row gap-8 mb-12">
               <div className="shrink-0">
                  <div className="w-16 h-20 bg-red-50 border border-red-100 rounded-2xl flex flex-col items-center justify-center text-red-500 shadow-sm">
                    <FaBullseye size={22} className="mb-1" />
                    <span className="text-lg font-black leading-none">01</span>
                  </div>
               </div>
               <div>
                 <h2 className="text-3xl lg:text-4xl font-extrabold text-[#0f172a] mb-3">
                   The Business Challenge
                 </h2>
                 <p className="text-[#475569] text-base lg:text-lg leading-relaxed max-w-3xl">
                   {cs.challenge || "Paper-based processes slowed down patient care, created communication gaps, and made it difficult to manage appointments, records, and reports efficiently."}
                 </p>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pt-10 border-t border-slate-100">
               <div className="relative lg:after:absolute lg:after:-right-4 lg:after:top-0 lg:after:h-full lg:after:w-[1px] lg:after:bg-slate-100">
                 <div className="w-10 h-10 rounded-full bg-red-50 text-red-400 flex items-center justify-center text-lg mb-4"><FaClipboardList /></div>
                 <h4 className="text-[15px] font-extrabold text-slate-900 mb-2">Manual Processes</h4>
                 <p className="text-sm text-slate-500 leading-relaxed font-medium">Paper-based records and manual workflows caused delays and errors.</p>
               </div>
               <div className="relative lg:after:absolute lg:after:-right-4 lg:after:top-0 lg:after:h-full lg:after:w-[1px] lg:after:bg-slate-100">
                 <div className="w-10 h-10 rounded-full bg-red-50 text-red-400 flex items-center justify-center text-lg mb-4"><FaUserFriends /></div>
                 <h4 className="text-[15px] font-extrabold text-slate-900 mb-2">Communication Gap</h4>
                 <p className="text-sm text-slate-500 leading-relaxed font-medium">Lack of real-time communication between patients and staff.</p>
               </div>
               <div className="relative lg:after:absolute lg:after:-right-4 lg:after:top-0 lg:after:h-full lg:after:w-[1px] lg:after:bg-slate-100">
                 <div className="w-10 h-10 rounded-full bg-red-50 text-red-400 flex items-center justify-center text-lg mb-4"><FaRegClock /></div>
                 <h4 className="text-[15px] font-extrabold text-slate-900 mb-2">Time Consuming</h4>
                 <p className="text-sm text-slate-500 leading-relaxed font-medium">Appointments, reports, and record retrieval took too much time.</p>
               </div>
               <div>
                 <div className="w-10 h-10 rounded-full bg-red-50 text-red-400 flex items-center justify-center text-lg mb-4"><FaChartBar /></div>
                 <h4 className="text-[15px] font-extrabold text-slate-900 mb-2">Limited Visibility</h4>
                 <p className="text-sm text-slate-500 leading-relaxed font-medium">No centralized system for tracking data and generating useful insights.</p>
               </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ==================================================
      4. SOLUTION & ARCHITECTURE
      ================================================== */}
      <section className="pb-20 lg:pb-24">
        <div className="container-custom px-6 sm:px-8 max-w-[1200px] mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-col md:flex-row gap-8 mb-12 items-start px-4 lg:px-8">
               <div className="shrink-0">
                  <div className="w-16 h-20 bg-green-50 border border-green-100 rounded-2xl flex flex-col items-center justify-center text-[#22C55E] shadow-sm">
                    <FaRegLightbulb size={22} className="mb-1" />
                    <span className="text-lg font-black leading-none">02</span>
                  </div>
               </div>
               <div>
                 <h2 className="text-3xl lg:text-4xl font-extrabold text-[#0f172a] mb-3">
                   Our Solution
                 </h2>
                 <p className="text-[#475569] text-base lg:text-lg leading-relaxed max-w-3xl">
                   {cs.solution || "We built an integrated digital health platform that streamlines operations, improves communication, and enhances patient care."}
                 </p>
               </div>
            </div>
            
            <div className="bg-[#FAFAFA] rounded-[32px] p-8 lg:p-12 border border-[#22C55E]/20 shadow-[0_20px_50px_rgba(34,197,94,0.05)]">
               <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-16 items-center">
                  
                  {/* Architecture Diagram Mockup */}
                  <div className="bg-white rounded-2xl p-6 sm:p-10 border border-slate-100 shadow-sm relative">
                     <div className="flex items-center justify-between mb-16 relative z-10">
                        {/* Next.js Box */}
                        <div className="bg-white border border-slate-100 shadow-md rounded-xl p-4 flex flex-col items-center justify-center w-32 h-20">
                          <div className="flex gap-1 mb-2 w-full"><div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div><div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div><div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div></div>
                          <SiNextdotjs className="text-3xl" />
                        </div>
                        {/* Arrow */}
                        <div className="flex-1 border-t-2 border-dashed border-[#22C55E]/40 mx-2 relative"><div className="absolute top-1/2 right-0 w-2 h-2 bg-[#22C55E] rotate-45 -mt-1 border-t-2 border-r-2 border-[#22C55E]"></div><div className="absolute top-1/2 left-0 w-2 h-2 bg-[#22C55E] rotate-45 -mt-1 border-b-2 border-l-2 border-[#22C55E]"></div></div>
                        {/* Node.js Box */}
                        <div className="bg-white border border-green-100 shadow-md shadow-green-100/50 rounded-xl p-4 flex items-center justify-center w-24 h-24 relative z-20">
                          <SiNodedotjs className="text-5xl text-[#339933]" />
                        </div>
                        {/* Arrow */}
                        <div className="flex-1 border-t-2 border-dashed border-[#22C55E]/40 mx-2 relative"><div className="absolute top-1/2 right-0 w-2 h-2 bg-[#22C55E] rotate-45 -mt-1 border-t-2 border-r-2 border-[#22C55E]"></div><div className="absolute top-1/2 left-0 w-2 h-2 bg-[#22C55E] rotate-45 -mt-1 border-b-2 border-l-2 border-[#22C55E]"></div></div>
                        {/* MongoDB Box */}
                        <div className="bg-white border border-slate-100 shadow-md rounded-xl p-4 flex items-center justify-center gap-2 w-36 h-20">
                          <SiMongodb className="text-2xl text-[#47A248]" /><span className="font-bold text-slate-800 text-sm">MongoDB</span>
                        </div>
                     </div>
                     
                     {/* Vercel Box (Bottom) */}
                     <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                        <div className="bg-white border border-slate-100 shadow-md rounded-xl px-6 py-3 flex items-center justify-center gap-2">
                           <svg viewBox="0 0 24 24" className="w-5 h-5"><path fill="#000" d="M12 2L24 22H0L12 2Z"/></svg>
                           <span className="font-extrabold text-slate-900">Vercel</span>
                        </div>
                     </div>
                     {/* Vertical connection lines */}
                     <div className="absolute bottom-16 left-24 w-1/2 h-16 border-b-2 border-l-2 border-dashed border-slate-200 rounded-bl-xl -z-0"></div>
                     <div className="absolute bottom-16 right-24 w-[38%] h-16 border-b-2 border-r-2 border-dashed border-slate-200 rounded-br-xl -z-0"></div>
                     <div className="absolute bottom-[80px] left-1/2 h-8 border-l-2 border-dashed border-slate-200 -z-0"></div>
                  </div>

                  {/* Architecture Details */}
                  <div>
                     <h3 className="text-2xl font-extrabold text-[#0f172a] mb-4 flex items-center gap-3">
                       <div className="w-10 h-10 rounded-xl bg-[#22C55E]/10 text-[#22C55E] flex items-center justify-center"><FaServer size={18} /></div>
                       System Architecture
                     </h3>
                     <p className="text-slate-600 leading-relaxed font-medium mb-8">
                       {cs.architecture || "Next.js SSR application deployed on Vercel, connecting to Node.js backend cluster, with MongoDB databases storing catalog and customer profiles."}
                     </p>
                     
                     <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                          <FaCheckCircle className="text-[#22C55E] text-base" /> Scalable & Secure
                        </div>
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                          <FaCheckCircle className="text-[#22C55E] text-base" /> Cloud Deployed
                        </div>
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                          <FaCheckCircle className="text-[#22C55E] text-base" /> High Performance
                        </div>
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                          <FaCheckCircle className="text-[#22C55E] text-base" /> Real-time Data Sync
                        </div>
                     </div>
                  </div>

               </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ==================================================
      5. TECHNOLOGY STACK
      ================================================== */}
      {technologies.length > 0 && (
        <section className="py-20 lg:py-24">
          <div className="container-custom px-6 sm:px-8 max-w-[1000px] mx-auto">
             <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mb-10 text-center">
                Technology Stack
              </h2>
              <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                {technologies.map((t, idx) => {
                  const techObj = techStack.find(item => item.name.toLowerCase() === t.toLowerCase().trim());
                  const IconComp = techObj?.icon;
                  return (
                    <div 
                      key={idx} 
                      className="bg-white px-6 py-4 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center gap-3 hover:-translate-y-1 transition-transform cursor-pointer w-[120px] sm:w-[140px]"
                    >
                      {IconComp ? (
                        <IconComp className="text-4xl" style={{ color: techObj.color }} />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-400">
                          {t.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span className="text-xs font-bold text-slate-700 text-center">{t}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ==================================================
      6. KEY FEATURES
      ================================================== */}
      {keyFeatures.length > 0 && (
        <section className="py-20 lg:py-24 bg-white border-y border-slate-100">
          <div className="container-custom px-6 sm:px-8 max-w-[1200px] mx-auto">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mb-12 text-center">
              Key Features Delivered
            </h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {keyFeatures.map((feat, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="bg-[#FAFAFA] border border-slate-200 p-6 rounded-3xl hover:border-[#1D4ED8]/50 hover:bg-blue-50/30 transition-colors flex items-start gap-4"
                >
                  <div className="w-8 h-8 rounded-full bg-[#22C55E]/10 text-[#22C55E] flex items-center justify-center font-bold shrink-0">
                    ✓
                  </div>
                  <span className="text-sm font-bold text-slate-800 pt-1 leading-snug">{feat}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================================================
      7. SCREENSHOTS GALLERY
      ================================================== */}
      {gallery.length > 0 && (
        <section className="py-20 lg:py-24">
          <div className="container-custom px-6 sm:px-8 max-w-[1320px] mx-auto">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mb-4 text-center">Project Gallery</h2>
            <p className="text-center text-slate-500 mb-12 max-w-2xl mx-auto">Take a visual tour through the key interfaces and user flows we designed and developed.</p>
            
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {gallery.map((img, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setPreviewIdx(idx)}
                  className="relative group rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-2xl transition-all border border-slate-100 bg-white"
                >
                  <img src={img.image_url} alt={img.caption || `Gallery ${idx}`} className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500" loading="lazy" />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-4 py-2 bg-white text-slate-900 font-bold rounded-xl shadow-lg">View Full Image</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================================================
      8. BUSINESS RESULTS
      ================================================== */}
      {metrics.length > 0 && (
        <section className="py-24 bg-slate-900 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#1D4ED8]/20 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#22C55E]/10 rounded-full blur-[100px]"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
          
          <div className="container-custom px-6 sm:px-8 max-w-[1200px] mx-auto relative z-10">
             <div className="text-center mb-16">
               <h2 className="text-3xl lg:text-5xl font-extrabold mb-4 text-white">The Impact</h2>
               <p className="text-slate-400 text-lg">Measurable business outcomes driving success.</p>
             </div>
             
             <div className="flex flex-wrap justify-center gap-8">
               {metrics.map((metric, idx) => (
                 <motion.div 
                   key={idx}
                   initial={{ opacity: 0, y: 30 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ duration: 0.6, delay: idx * 0.1 }}
                   className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 lg:p-12 text-center min-w-[280px] flex-1 max-w-[400px]"
                 >
                   <div className="text-5xl lg:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#4ade80] to-[#3b82f6] mb-4 drop-shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                     {metric.value}
                   </div>
                   <div className="text-sm lg:text-base font-bold text-slate-300 uppercase tracking-widest">
                     {metric.label}
                   </div>
                 </motion.div>
               ))}
             </div>
          </div>
        </section>
      )}

      {/* ==================================================
      9. CLIENT TESTIMONIAL
      ================================================== */}
      {cs.client_review && (
        <section className="py-24 bg-white">
          <div className="container-custom px-6 sm:px-8 max-w-[900px] mx-auto text-center">
            <FaQuoteLeft className="text-5xl text-[#1D4ED8]/20 mx-auto mb-8" />
            <p className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug mb-10 italic">
              "{cs.client_review}"
            </p>
            <div className="flex items-center justify-center gap-4">
              {cs.client_logo ? (
                 <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center p-2">
                   <img src={cs.client_logo} alt={cs.client_name} className="max-w-full max-h-full object-contain" />
                 </div>
              ) : (
                 <div className="w-16 h-16 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center font-bold text-xl">
                   {cs.client_name?.charAt(0) || 'C'}
                 </div>
              )}
              <div className="text-left">
                <div className="font-extrabold text-slate-900 text-lg">{cs.client_name}</div>
                <div className="text-sm font-bold text-slate-500">{cs.client_position} {cs.client_company && `, ${cs.client_company}`}</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================================================
      10. RELATED PROJECTS
      ================================================== */}
      {relatedProjects.length > 0 && (
        <section className="py-24 bg-[#FAFAFA] border-t border-slate-100">
          <div className="container-custom px-6 sm:px-8 max-w-[1320px] mx-auto">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-3xl font-extrabold text-slate-900">Similar Case Studies</h2>
              <Link to="/case-studies" className="text-[#1D4ED8] font-bold text-sm hover:underline hidden sm:block">View All Projects</Link>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {relatedProjects.map((proj) => (
                <Link 
                  key={proj.id} 
                  to={`/case-studies/${proj.slug}`} 
                  className="group bg-white rounded-[24px] border border-slate-100 shadow-sm hover:shadow-xl hover:border-blue-100 overflow-hidden transition-all duration-300 flex flex-col h-full hover:-translate-y-2"
                >
                  <div className="relative h-56 overflow-hidden bg-slate-50">
                    <img src={proj.thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-white text-slate-900 shadow-sm">
                        {proj.industry}
                      </span>
                    </div>
                  </div>
                  <div className="p-8 flex-1 flex flex-col justify-between">
                    <h5 className="font-extrabold text-xl text-slate-900 group-hover:text-[#1D4ED8] transition-colors leading-tight mb-4">
                      {proj.title}
                    </h5>
                    <span className="text-[#1D4ED8] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 group-hover:gap-2 transition-all">
                      Read Case Study <FaArrowRight size={10} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================================================
      11. FINAL CTA
      ================================================== */}
      <section className="py-24 bg-white border-t border-slate-100">
        <div className="container-custom px-6 sm:px-8 max-w-[1000px] mx-auto">
          <div className="bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] rounded-[40px] p-10 sm:p-16 text-center text-white shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-6 leading-tight">
                Ready to Build Your Next Digital Product?
              </h2>
              <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
                Let’s collaborate to create enterprise software solutions that drive growth, efficiency, and innovation.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/contact" className="px-8 py-4 bg-white text-[#1D4ED8] font-bold rounded-2xl shadow-lg hover:scale-105 transition-transform">
                  Book Consultation
                </Link>
                <Link to="/project-enquiry" className="px-8 py-4 bg-[#22C55E] text-white font-bold rounded-2xl shadow-lg hover:scale-105 transition-transform">
                  Start Your Project
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
      LIGHTBOX MODAL
      ================================================== */}
      <AnimatePresence>
        {previewIdx !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setPreviewIdx(null)}
          >
            <button 
              onClick={() => setPreviewIdx(null)}
              className="absolute top-6 right-6 sm:top-10 sm:right-10 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors backdrop-blur-md z-[101]"
            >
              <FaTimes size={20} />
            </button>

            {gallery.length > 1 && (
              <button 
                onClick={(e) => { e.stopPropagation(); handlePrevImage(); }}
                className="absolute left-4 sm:left-10 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors backdrop-blur-md z-[101]"
              >
                <FaChevronLeft size={24} />
              </button>
            )}

            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative max-w-6xl max-h-[85vh] w-full rounded-2xl overflow-hidden shadow-2xl bg-black"
              onClick={(e) => e.stopPropagation()}
            >
              <img 
                src={gallery[previewIdx].image_url} 
                alt={gallery[previewIdx].caption || ""} 
                className="w-full h-full object-contain max-h-[85vh] mx-auto"
              />
              {gallery[previewIdx].caption && (
                <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                  <p className="text-white font-bold text-lg text-center drop-shadow-md">{gallery[previewIdx].caption}</p>
                </div>
              )}
            </motion.div>

            {gallery.length > 1 && (
              <button 
                onClick={(e) => { e.stopPropagation(); handleNextImage(); }}
                className="absolute right-4 sm:right-10 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors backdrop-blur-md z-[101]"
              >
                <FaChevronRight size={24} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
