import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { publicApi } from '../api/services';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaArrowRight, FaStar, FaTrophy, FaFolder, FaRegCalendarAlt, 
  FaUserCheck, FaMedal, FaUsers, FaChartBar, FaRegFolder, FaRegUser, FaCog, FaChartLine, FaBriefcase, FaChartPie, FaAws
} from 'react-icons/fa';
import { SiReact, SiJavascript, SiMongodb, SiTypescript, SiPython } from 'react-icons/si';

// Framer Motion Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export function CaseStudiesPage() {
  // Filter state
  const [industry, setIndustry] = useState('');
  const [country, setCountry] = useState('');
  const [limit, setLimit] = useState(10);

  // Dynamic values for filters
  const [filterOptions] = useState({
    industries: ['E-Commerce', 'Education', 'Fintech', 'Healthcare', 'Real Estate', 'Technology'],
    countries: ['Sri Lanka', 'USA', 'UK', 'Canada', 'Australia', 'Global']
  });

  const { data: listData, isLoading } = useQuery({
    queryKey: ['case-studies-filtered', industry, country, limit],
    queryFn: () => publicApi.getCaseStudies({
      industry, country, limit, page: 1
    }),
    keepPreviousData: true
  });

  const caseStudies = listData?.data || [];

  const listRef = useRef(null);
  const handleExploreClick = () => {
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#FAFAFA] text-slate-900 font-sans antialiased selection:bg-[#1D4ED8] selection:text-white">
      <Helmet>
        <title>Case Studies & Success Stories | AppZ Makers</title>
        <meta name="description" content="Discover how AppZ Makers delivers innovative software solutions and digital transformations for businesses worldwide." />
      </Helmet>

      {/* ==================================================
      1. HERO SECTION (Clean & Premium)
      ================================================== */}
      <section className="relative overflow-hidden bg-[#F8FAFC] pt-10 pb-12 lg:pt-16 lg:pb-16">
        {/* Decorative background elements matching the image */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 grid grid-cols-3 gap-2 opacity-10 hidden lg:grid">
           {Array.from({length: 9}).map((_, i) => <div key={`bg1-${i}`} className="w-2 h-2 rounded-full bg-[#1D4ED8]"></div>)}
        </div>
        <div className="absolute bottom-20 right-10 grid grid-cols-3 gap-2 opacity-20 hidden lg:grid">
           {Array.from({length: 9}).map((_, i) => <div key={`bg2-${i}`} className="w-2 h-2 rounded-full bg-[#22C55E]"></div>)}
        </div>
        <div className="absolute top-10 right-0 w-[600px] h-[600px] border-[1px] border-blue-200/50 rounded-full opacity-50 -z-10 translate-x-1/3 -translate-y-1/4 hidden lg:block"></div>
        <div className="absolute top-20 right-10 w-[400px] h-[400px] border-[1px] border-blue-200/50 rounded-full opacity-50 -z-10 translate-x-1/3 -translate-y-1/4 hidden lg:block"></div>
        <div className="absolute top-1/2 right-0 w-[200px] h-[400px] bg-gradient-to-l from-[#1D4ED8] to-[#22C55E] rounded-l-full opacity-20 -z-10 blur-[80px] hidden lg:block"></div>
        
        <div className="container-custom px-6 sm:px-8 max-w-[1300px] relative z-10 mx-auto">
          <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-8 items-center">
            
            {/* Left Side */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="space-y-8 text-left z-20 relative"
            >
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest bg-blue-100/50 text-[#1D4ED8] border border-blue-100">
                  <FaTrophy size={12} /> OUR SUCCESS STORIES
                </span>
                <h1 className="text-[56px] sm:text-[72px] lg:text-[84px] font-extrabold leading-[1] tracking-tight">
                  <span className="text-[#0f172a] block">Case</span>
                  <span className="text-[#22C55E] block">Studies</span>
                </h1>
                <div className="w-14 h-1 bg-[#1D4ED8] mt-2 mb-4"></div>
                <p className="text-lg text-slate-500 max-w-[420px] leading-relaxed pt-2">
                  Discover how AppZ Makers delivers innovative, enterprise-grade software solutions that drive real business impact and measurable results.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
                <button 
                  onClick={handleExploreClick}
                  className="px-6 py-3.5 rounded-[12px] text-sm font-bold text-white bg-[#1D4ED8] hover:bg-blue-800 shadow-[0_8px_20px_rgba(29,78,216,0.25)] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex items-center gap-2"
                >
                  <FaFolder /> Explore Case Studies
                </button>
                <Link to="/contact" className="px-6 py-3.5 rounded-[12px] text-sm font-bold text-[#1f2937] bg-white border border-[#22C55E] hover:bg-green-50 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex items-center gap-2 shadow-sm">
                  <FaRegCalendarAlt className="text-[#22C55E]" /> Request Consultation
                </Link>
              </div>

              {/* Stats Row */}
              <div className="flex flex-wrap gap-x-8 gap-y-4 pt-8 mt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100/50 flex items-center justify-center text-[#22C55E]">
                    <FaUserCheck size={18} />
                  </div>
                  <div>
                    <div className="text-lg font-black text-slate-900 leading-none mb-0.5">20+</div>
                    <div className="text-[11px] font-semibold text-slate-500">Countries Served</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100/50 flex items-center justify-center text-[#1D4ED8]">
                    <FaMedal size={18} />
                  </div>
                  <div>
                    <div className="text-lg font-black text-slate-900 leading-none mb-0.5">12+</div>
                    <div className="text-[11px] font-semibold text-slate-500">Years Experience</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100/50 flex items-center justify-center text-purple-500">
                    <FaUsers size={18} />
                  </div>
                  <div>
                    <div className="text-lg font-black text-slate-900 leading-none mb-0.5">100+</div>
                    <div className="text-[11px] font-semibold text-slate-500">Happy Clients</div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Side - Dashboard Mockup */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
              className="relative hidden lg:block h-[500px]"
            >
              {/* Floating Stat Card 1 */}
              <motion.div 
                animate={{ y: [0, -10, 0] }} 
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-2 right-[-20px] bg-white px-5 py-4 rounded-[20px] shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-slate-50 flex items-center gap-4 z-30"
              >
                <div className="w-10 h-10 rounded-full bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E]">
                  <FaBriefcase size={16} />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900 leading-none">250+</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1">Projects Delivered</div>
                </div>
              </motion.div>

              {/* Floating Stat Card 2 */}
              <motion.div 
                animate={{ y: [0, 10, 0] }} 
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-10 left-5 bg-white px-5 py-4 rounded-[20px] shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-slate-50 flex items-center gap-4 z-30"
              >
                <div className="w-10 h-10 rounded-full bg-[#1D4ED8]/10 flex items-center justify-center text-[#1D4ED8]">
                  <FaStar size={16} />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900 leading-none">98%</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1">Client Satisfaction</div>
                </div>
              </motion.div>

              {/* Dashboard UI */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[580px] h-[380px] bg-white rounded-[24px] shadow-[0_30px_60px_rgba(0,0,0,0.12)] flex overflow-hidden border-[6px] border-white z-20">
                {/* Sidebar */}
                <div className="w-[160px] bg-[#0f172a] text-white p-5 flex flex-col">
                  <div className="text-lg font-black mb-8 leading-none">
                    <span className="text-blue-400">APPZ</span><br/>
                    <span className="text-white text-xs tracking-widest font-bold">MAKERS</span>
                    <div className="w-8 h-0.5 bg-blue-500 mt-2"></div>
                  </div>
                  <nav className="space-y-1 flex-1">
                    <div className="flex items-center gap-3 px-3 py-2.5 bg-blue-600 rounded-lg text-xs font-semibold"><FaChartPie size={12} /> Overview</div>
                    <div className="flex items-center gap-3 px-3 py-2.5 text-slate-400 text-xs font-medium"><FaChartBar size={12} /> Analytics</div>
                    <div className="flex items-center gap-3 px-3 py-2.5 text-slate-400 text-xs font-medium"><FaRegFolder size={12} /> Projects</div>
                    <div className="flex items-center gap-3 px-3 py-2.5 text-slate-400 text-xs font-medium"><FaRegUser size={12} /> Clients</div>
                    <div className="flex items-center gap-3 px-3 py-2.5 text-slate-400 text-xs font-medium"><FaChartLine size={12} /> Reports</div>
                    <div className="flex items-center gap-3 px-3 py-2.5 text-slate-400 text-xs font-medium"><FaCog size={12} /> Settings</div>
                  </nav>
                </div>
                {/* Main */}
                <div className="flex-1 bg-[#FAFAFA] p-6 flex flex-col gap-4">
                  <h3 className="text-sm font-extrabold text-slate-800">Dashboard Overview</h3>
                  {/* Top 3 Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-50 flex flex-col justify-between h-20">
                      <span className="text-[9px] text-slate-500 font-medium">Total Projects</span>
                      <span className="text-lg font-black text-slate-800">250+</span>
                      <div className="h-1 w-full bg-green-100 rounded mt-1"><div className="h-full bg-green-500 w-3/4 rounded"></div></div>
                    </div>
                    <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-50 flex flex-col justify-between h-20">
                      <span className="text-[9px] text-slate-500 font-medium">Success Rate</span>
                      <div className="flex items-end justify-between">
                        <span className="text-lg font-black text-slate-800">98%</span>
                        <div className="w-5 h-5 rounded-full border-[3px] border-blue-600 border-r-blue-100 mb-0.5"></div>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-50 flex flex-col justify-between h-20">
                      <span className="text-[9px] text-slate-500 font-medium">Happy Clients</span>
                      <span className="text-lg font-black text-slate-800">100+</span>
                      <div className="h-1 w-full bg-purple-100 rounded mt-1"><div className="h-full bg-purple-500 w-full rounded"></div></div>
                    </div>
                  </div>
                  {/* Charts row */}
                  <div className="grid grid-cols-2 gap-3 flex-1 pb-1">
                    <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-50 flex flex-col">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[9px] font-bold text-slate-700">Project Performance</span>
                        <span className="text-[8px] text-slate-400 font-medium">This Year ▼</span>
                      </div>
                      <div className="flex-1 relative">
                        {/* Fake Line Chart */}
                        <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible mt-2">
                          <polyline fill="none" stroke="#3b82f6" strokeWidth="1.5" points="0,40 10,35 20,45 30,30 40,35 50,20 60,30 70,25 80,15 90,20 100,5" />
                          <circle cx="100" cy="5" r="2" fill="#3b82f6" />
                          <circle cx="80" cy="15" r="1.5" fill="#3b82f6" />
                          <circle cx="50" cy="20" r="1.5" fill="#3b82f6" />
                          <circle cx="30" cy="30" r="1.5" fill="#3b82f6" />
                        </svg>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-50 flex flex-col">
                      <span className="text-[9px] font-bold text-slate-700 mb-2">Technologies</span>
                      <div className="grid grid-cols-3 gap-y-3 my-auto px-1">
                        <SiReact className="text-[#61DAFB] text-[18px] mx-auto" />
                        <SiJavascript className="text-[#F7DF1E] text-[18px] mx-auto" />
                        <FaAws className="text-[#FF9900] text-[18px] mx-auto" />
                        <SiMongodb className="text-[#47A248] text-[18px] mx-auto" />
                        <SiTypescript className="text-[#3178C6] text-[18px] mx-auto" />
                        <SiPython className="text-[#3776AB] text-[18px] mx-auto" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==================================================
      2. CONTENT AREA (White Box layout matching screenshot)
      ================================================== */}
      <section ref={listRef} className="pt-8 pb-16 bg-white scroll-mt-20 min-h-screen">
        <div className="container-custom px-6 sm:px-8 max-w-[1100px] mx-auto">
          
          {/* Simple Clean Filters (Screenshot style) */}
          <div className="flex items-center gap-4 mb-16 border-b border-slate-100 pb-6">
            <span className="text-sm font-semibold text-slate-500">Filters:</span>
            
            {/* Industry Pill */}
            <div className="relative">
              <select 
                className="appearance-none bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold py-2 pl-4 pr-10 rounded-full outline-none cursor-pointer transition-colors border border-transparent focus:border-slate-300"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2364748B\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundPosition: 'right 12px center', backgroundRepeat: 'no-repeat', backgroundSize: '12px' }}
              >
                <option value="">Industry</option>
                {filterOptions.industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
              </select>
            </div>

            {/* Region/Country Pill */}
            <div className="relative">
              <select 
                className="appearance-none bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold py-2 pl-4 pr-10 rounded-full outline-none cursor-pointer transition-colors border border-transparent focus:border-slate-300"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2364748B\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundPosition: 'right 12px center', backgroundRepeat: 'no-repeat', backgroundSize: '12px' }}
              >
                <option value="">Region</option>
                {filterOptions.countries.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            
            {(industry || country) && (
              <button 
                onClick={() => { setIndustry(''); setCountry(''); }} 
                className="text-xs font-bold text-red-500 hover:text-red-600 underline ml-2 transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {/* List of Case Studies (Horizontal Layout) */}
          {isLoading ? (
            <div className="space-y-16">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex flex-col md:flex-row gap-8 lg:gap-12 items-center animate-pulse">
                  <div className="w-full md:w-[45%] h-[280px] bg-slate-100 rounded-3xl"></div>
                  <div className="w-full md:w-[55%] space-y-4">
                    <div className="w-24 h-8 bg-slate-100 rounded-lg"></div>
                    <div className="w-3/4 h-8 bg-slate-100 rounded-lg"></div>
                    <div className="w-full h-4 bg-slate-100 rounded"></div>
                    <div className="w-5/6 h-4 bg-slate-100 rounded"></div>
                    <div className="w-32 h-4 bg-slate-100 rounded mt-4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : caseStudies.length === 0 ? (
            <div className="py-20 text-center">
              <span className="text-4xl block mb-4">🔍</span>
              <h3 className="text-xl font-bold text-slate-900 mb-2">No projects found</h3>
              <p className="text-slate-500">We couldn't find any case studies matching your filters.</p>
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="space-y-16 md:space-y-24" // Lots of breathing room between items
            >
              <AnimatePresence>
                {caseStudies.map((cs) => (
                  <motion.div key={cs.id} variants={itemVariants} layout>
                    <Link 
                      to={`/case-studies/${cs.slug}`}
                      className="group flex flex-col md:flex-row gap-8 lg:gap-12 items-center"
                    >
                      {/* Image Area (Left) */}
                      <div className="w-full md:w-[45%] shrink-0 overflow-hidden rounded-[24px] bg-slate-50 relative shadow-[0_10px_30px_rgba(0,0,0,0.05)] border border-slate-100">
                         <div className="absolute inset-0 bg-[#1D4ED8]/0 group-hover:bg-[#1D4ED8]/10 transition-colors duration-500 z-10"></div>
                         <img 
                          src={cs.thumbnail || "https://placehold.co/800x600/f8fafc/cbd5e1?text=AppZ+Makers"} 
                          alt={cs.title} 
                          className="w-full h-[260px] sm:h-[300px] lg:h-[320px] object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-in-out" 
                          loading="lazy"
                        />
                      </div>

                      {/* Content Area (Right) */}
                      <div className="w-full md:w-[55%] flex flex-col items-start text-left">
                        {/* Client Logo or Text */}
                        {cs.client_logo ? (
                          <img src={cs.client_logo} alt="Client Logo" className="h-10 object-contain mb-6 grayscale group-hover:grayscale-0 transition-all duration-300" />
                        ) : (
                          <div className="mb-6 px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded uppercase tracking-wider">
                            {cs.client_name || cs.industry}
                          </div>
                        )}
                        
                        {/* Title */}
                        <h2 className="text-2xl lg:text-[28px] font-extrabold text-slate-900 leading-tight mb-4 group-hover:text-[#1D4ED8] transition-colors duration-300">
                          {cs.title}
                        </h2>
                        
                        {/* Description */}
                        <p className="text-slate-500 text-base leading-relaxed mb-6">
                          {cs.challenge || cs.short_description || "Enterprise system re-architecture and digital transformation solution tailored for modern business needs."}
                        </p>
                        
                        {/* Read More Link */}
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-[#1D4ED8] transition-all">
                          Read More <FaArrowRight size={12} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Load More Pagination */}
          {!isLoading && caseStudies.length >= limit && (
             <div className="flex justify-center pt-24 pb-10">
               <button 
                 onClick={() => setLimit(prev => prev + 10)}
                 className="px-8 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-full hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors shadow-sm flex items-center gap-2"
               >
                 Load More <FaArrowRight size={12} />
               </button>
             </div>
          )}

        </div>
      </section>

    </div>
  );
}
