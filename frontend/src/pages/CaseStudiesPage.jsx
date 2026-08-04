import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { publicApi } from '../api/services';
import { 
  FaSearch, FaChevronLeft, FaChevronRight, FaArrowRight, FaStar, 
  FaGlobe, FaLaptopCode, FaChartBar, FaClock, FaUsers,
  FaBuilding, FaBriefcase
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

export function CaseStudiesPage() {
  // Query site settings for dynamic floating stats
  // Query featured case study
  const { data: featuredData } = useQuery({
    queryKey: ['case-study-featured'],
    queryFn: publicApi.getFeaturedCaseStudy
  });
  const featuredProject = featuredData?.data;

  // Filter and Sorting state
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('');
  const [technology, setTechnology] = useState('');
  const [service, setService] = useState('');
  const [year, setYear] = useState('');
  const [country, setCountry] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [limit, setLimit] = useState(6);
  const [activeTab, setActiveTab] = useState('Overview');

  // Dynamic values extracted from seed data
  const [filterOptions] = useState({
    industries: ['E-Commerce', 'Education', 'Fintech', 'Healthcare', 'Real Estate'],
    services: ['Web Application Development', 'Mobile Application Development'],
    technologies: ['React', 'Node.js', 'Express.js', 'MySQL', 'TailwindCSS', 'Next.js', 'MongoDB', 'React Native', 'Prisma'],
    years: ['2026', '2024', '2023'],
    countries: ['Sri Lanka', 'USA', 'UK', 'Canada', 'Australia']
  });

  // Query filtered case studies list
  const { data: listData, isLoading: isListLoading } = useQuery({
    queryKey: ['case-studies-filtered', search, industry, technology, service, year, country, sortBy, limit],
    queryFn: () => publicApi.getCaseStudies({
      search,
      industry,
      technology,
      service,
      year,
      country,
      sort_by: sortBy,
      limit,
      page: 1
    }),
    keepPreviousData: true
  });

  const caseStudies = listData?.data || [];

  // Scroll to grid target on explore button click
  const gridRef = useRef(null);
  const handleExploreClick = () => {
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Testimonials Slider state
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  void activeTestimonial;
  const testimonials = [
    {
      id: 1,
      name: 'John Richardson',
      company: 'FinCorp Platform',
      position: 'CTO',
      rating: 5,
      review: 'AppZ Makers transformed our platform reliability completely. Their microservice migration strategy saved us months of downtime and has positioned us as a market leader.',
      photo: 'https://placehold.co/100x100/1D4ED8/white?text=JR'
    },
    {
      id: 2,
      name: 'Dr. Sarah Lee',
      company: 'MediCare',
      position: 'Director',
      rating: 5,
      review: 'The patient experience has improved dramatically. AppZ Makers understood our complex compliance requirements and delivered an interface both patients and doctors love.',
      photo: 'https://placehold.co/100x100/22C55E/white?text=SL'
    },
    {
      id: 3,
      name: 'Mike Chen',
      company: 'RetailPlus',
      position: 'VP of Engineering',
      rating: 5,
      review: 'AppZ Makers executed a seamless migration with zero disruption to our active customers. Our site didn’t flinch during our biggest sales event of the year.',
      photo: 'https://placehold.co/100x100/334155/white?text=MC'
    }
  ];

  const handleNextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };
  const handlePrevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <div className="bg-white text-slate-900 font-sans antialiased">
      <Helmet>
        <title>Client Case Studies & Success Stories | AppZ Makers</title>
        <meta name="description" content="Discover how AppZ Makers accelerates digital transformation, clouds scale, and develops custom software for enterprise leaders worldwide." />
      </Helmet>

      {/* ==================================================
      SECTION 1 — HERO
      ================================================== */}
      <section className="relative overflow-hidden bg-[#ffffff] z-0 pt-10 pb-16 font-sans lg:pt-12 lg:pb-20">
        {/* Soft abstract background blob (Left) */}
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-[#EEF2FF] rounded-full blur-3xl -z-10 -translate-x-1/3 -translate-y-1/4 opacity-70"></div>
        
        {/* Decorative Green Ring (Left) */}
        <div className="absolute top-[55%] left-[5%] w-8 h-8 rounded-full border-[3px] border-[#34D399] -z-10 opacity-90 hidden sm:block"></div>

        {/* Dots Pattern (Left) */}
        <div className="absolute top-40 left-[8%] hidden lg:block opacity-30 -z-10">
          <svg width="60" height="100" fill="none" className="text-blue-300">
            <pattern id="dotsLeft" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="2" fill="currentColor" />
            </pattern>
            <rect width="60" height="100" fill="url(#dotsLeft)" />
          </svg>
        </div>

        {/* Right Blue Curvy Blob (Small top corner) */}
        <svg className="absolute top-0 right-0 w-[150px] lg:w-[250px] h-auto -z-10 opacity-60" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M200 0H0C50 50 100 100 150 200H200V0Z" fill="#EEF2FF" />
        </svg>

        {/* Triangle (Top Right) */}
        <svg className="absolute top-[15%] right-[45%] w-5 h-5 text-blue-500 opacity-80 -z-10 hidden lg:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
        
        {/* Triangle (Right Edge) */}
        <svg className="absolute top-[45%] right-[5%] w-6 h-6 text-blue-500 opacity-80 -z-10 hidden lg:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="19 3 5 12 19 21 19 3" />
        </svg>

        {/* Dots Pattern (Center-Right) */}
        <div className="absolute top-40 right-[42%] hidden lg:block opacity-30 -z-10">
          <svg width="60" height="100" fill="none" className="text-blue-300">
            <pattern id="dotsRight" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="2" fill="currentColor" />
            </pattern>
            <rect width="60" height="100" fill="url(#dotsRight)" />
          </svg>
        </div>

        <div className="container-custom px-6 sm:px-8 max-w-[1320px] relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left side info */}
            <div className="lg:col-span-6 space-y-7 text-left">
              <div className="space-y-4">
                <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-widest bg-green-50 text-[#10B981]">
                  OUR SUCCESS STORIES
                </span>
                <h1 className="text-5xl sm:text-6xl lg:text-[68px] font-extrabold text-[#0a1f44] leading-[1.1] tracking-tight">
                  Case Studies
                </h1>
                <p className="text-lg sm:text-[19px] text-slate-500 max-w-lg leading-relaxed pt-2">
                  See how AppZ Makers transforms businesses through innovative technology solutions that deliver real results.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
                <button 
                  onClick={handleExploreClick}
                  className="px-7 py-3.5 rounded-[10px] text-[15px] font-bold text-white bg-[#0044E4] hover:bg-blue-800 shadow-[0_4px_14px_rgba(0,68,228,0.25)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
                >
                  Explore Success Stories <FaArrowRight size={14} />
                </button>
                <Link to="/contact" className="px-7 py-3.5 rounded-[10px] text-[15px] font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4.5 h-4.5 text-slate-500">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12V15Zm0 2.25h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75V15Zm0 2.25h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5V15Zm0 2.25h.008v.008H7.5v-.008Zm6.75-4.5h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V15Zm0 2.25h.008v.008h-.008v-.008Zm2.25-4.5h.008v.008H16.5v-.008Zm0 2.25h.008v.008H16.5V15Z" />
                  </svg>
                  Book a Consultation
                </Link>
              </div>
            </div>

            {/* Right side Large Image & Badge */}
            <div className="lg:col-span-6 relative pt-10 lg:pt-0">
              {/* Decorative Green Blob (Properly positioned behind the image only) */}
              <div className="absolute top-[15%] -left-[15%] lg:-left-[20%] w-[350px] h-[350px] lg:w-[450px] lg:h-[450px] bg-[#34D399] rounded-[100px] -rotate-12 -z-10 opacity-80"></div>

              <div className="relative rounded-[24px] overflow-hidden shadow-2xl bg-white w-full">
                <img 
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80" 
                  alt="AppZ Makers Team" 
                  className="w-full h-80 lg:h-[480px] object-cover object-center" 
                />
                
                {/* Floating green card bottom right */}
                <div className="absolute bottom-6 right-6 bg-white py-3 px-5 sm:py-4 sm:px-6 rounded-[16px] shadow-[0_10px_40px_rgba(0,0,0,0.12)] border border-slate-50 flex items-center gap-3 sm:gap-4 animate-float">
                  <div className="w-11 h-11 rounded-full bg-[#10B981] flex items-center justify-center text-white shrink-0 shadow-sm">
                    <FaChartBar size={18} />
                  </div>
                  <div className="text-left pr-2">
                    <span className="block text-[22px] font-black text-slate-900 leading-tight">250+</span>
                    <span className="text-[12px] text-slate-500 font-bold block mt-0.5">Successful Projects</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Four stats cards horizontal row */}
          <div className="mt-20 lg:mt-24">
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
              
              <div className="bg-white px-6 py-5 rounded-[20px] shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-slate-50 flex items-center gap-4 flex-1 min-w-[220px]">
                <div className="w-12 h-12 rounded-full bg-[#EEF2FF] flex items-center justify-center text-[#3B82F6] shrink-0">
                  <FaBriefcase size={20} />
                </div>
                <div className="text-left">
                  <span className="block text-2xl font-black text-slate-900 leading-tight">250+</span>
                  <span className="text-[13px] text-slate-500 font-semibold block mt-0.5">Projects Delivered</span>
                </div>
              </div>

              <div className="bg-white px-6 py-5 rounded-[20px] shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-slate-50 flex items-center gap-4 flex-1 min-w-[220px]">
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-[#10B981] shrink-0">
                  <FaStar size={20} />
                </div>
                <div className="text-left">
                  <span className="block text-2xl font-black text-slate-900 leading-tight">98%</span>
                  <span className="text-[13px] text-slate-500 font-semibold block mt-0.5">Client Satisfaction</span>
                </div>
              </div>

              <div className="bg-white px-6 py-5 rounded-[20px] shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-slate-50 flex items-center gap-4 flex-1 min-w-[220px]">
                <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-[#F59E0B] shrink-0">
                  <FaClock size={20} />
                </div>
                <div className="text-left">
                  <span className="block text-2xl font-black text-slate-900 leading-tight">12+</span>
                  <span className="text-[13px] text-slate-500 font-semibold block mt-0.5">Years Experience</span>
                </div>
              </div>

              <div className="bg-white px-6 py-5 rounded-[20px] shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-slate-50 flex items-center gap-4 flex-1 min-w-[220px]">
                <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-[#6366F1] shrink-0">
                  <FaBuilding size={20} />
                </div>
                <div className="text-left">
                  <span className="block text-2xl font-black text-slate-900 leading-tight">20+</span>
                  <span className="text-[13px] text-slate-500 font-semibold block mt-0.5">Industries Served</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
      SECTION 2 — FEATURED CASE STUDY SHOWCASE
      ================================================== */}
      {featuredProject && (
        <section className="py-24 border-t border-slate-100 bg-white">
          <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-[#f8fafc] p-8 sm:p-12 rounded-[40px] border border-slate-100 shadow-sm text-left">
              
              {/* Column 1: Details (Left side) */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-[#F0FDF4] text-[#22C55E] border border-green-100">
                    FEATURED SUCCESS STORY
                  </span>
                  <h3 className="text-2xl sm:text-3.5xl font-extrabold text-slate-900 tracking-tight leading-tight mt-3">
                    {featuredProject.title}
                  </h3>
                </div>

                {/* Badges row */}
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-blue-50 text-[#1D4ED8] text-sm font-semibold rounded-full border border-blue-100">
                    {featuredProject.industry}
                  </span>
                  <span className="px-3 py-1 bg-cyan-50 text-cyan-700 text-sm font-semibold rounded-full border border-cyan-100">
                    {featuredProject.service}
                  </span>
                  <span className="px-3 py-1 bg-amber-50 text-amber-700 text-sm font-semibold rounded-full border border-amber-100 inline-flex items-center gap-1">
                    <span>🇱🇰</span> {featuredProject.country}
                  </span>
                </div>

                <p className="text-slate-600 text-base leading-relaxed">
                  {featuredProject.challenge}
                </p>

                {/* Quick Info Columns */}
                <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-200/60 text-base">
                  <div>
                    <span className="block text-slate-400 text-sm font-semibold uppercase tracking-wider">Project Duration</span>
                    <span className="font-extrabold text-slate-800 text-lg">{featuredProject.duration}</span>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-sm font-semibold uppercase tracking-wider">Team Size</span>
                    <span className="font-extrabold text-slate-800 text-lg">{featuredProject.team_size} Members</span>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-sm font-semibold uppercase tracking-wider">Completion</span>
                    <span className="font-extrabold text-slate-800 text-lg">Jan 2024</span>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-sm font-semibold uppercase tracking-wider">Technologies</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {featuredProject.technology && featuredProject.technology.split(',').slice(0, 3).map((t, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-white text-slate-700 text-xs rounded-[6px] border border-slate-200 font-semibold">
                          {t.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link 
                    to={`/case-studies/${featuredProject.slug}`}
                    className="px-5 py-3 rounded-[12px] text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Read Case Study <FaArrowRight size={10} className="text-slate-400" />
                  </Link>
                  {featuredProject.project_url && (
                    <a 
                      href={featuredProject.project_url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="px-5 py-3 rounded-[12px] text-sm font-bold text-white bg-[#22C55E] hover:bg-emerald-600 transition-colors shadow-md inline-flex items-center gap-1.5"
                    >
                      View Live Project <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" /></svg>
                    </a>
                  )}
                </div>
              </div>

              {/* Column 2: Laptop Mockup (Center side) */}
              <div className="lg:col-span-4 flex items-center justify-center">
                <div className="relative w-full max-w-[340px] perspective-[1000px]">
                  {/* Laptop screen bezel */}
                  <div className="bg-[#1e293b] rounded-t-[18px] p-2 pb-0 border-[3px] border-[#334155] shadow-2xl relative">
                    {/* Camera */}
                    <div className="w-1.5 h-1.5 bg-[#475569] rounded-full absolute top-1 left-1/2 -translate-x-1/2"></div>
                    {/* Screen content */}
                    <div className="rounded-t-[8px] overflow-hidden aspect-[16/10] bg-slate-900 border border-slate-950 relative">
                      <img 
                        src={featuredProject.hero_image || featuredProject.thumbnail || "https://placehold.co/600x400/1D4ED8/white?text=Dashboard"} 
                        alt="AppZ Makers Featured Case Study Dashboard" 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                  </div>
                  {/* Laptop base keyboard container */}
                  <div className="relative">
                    <div className="h-3 bg-[#64748b] rounded-b-[8px] border-t border-[#94a3b8] shadow-md relative z-10 flex justify-center">
                      {/* Notch */}
                      <div className="w-12 h-1 bg-[#334155] rounded-b-[4px]"></div>
                    </div>
                    {/* Keyboard depth shadow */}
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-[92%] h-1 bg-slate-950/20 rounded-full blur-[2px]"></div>
                  </div>
                </div>
              </div>

              {/* Column 3: Business Impact Panel (Right side) */}
              <div className="lg:col-span-3">
                <div className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-sm space-y-6 text-left h-full flex flex-col justify-center">
                  <h4 className="font-extrabold text-slate-900 text-base tracking-tight border-b border-slate-100 pb-3 block">
                    Business Impact
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-[#22C55E] shrink-0 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" /></svg>
                      </div>
                      <div>
                        <span className="block text-2xl font-black text-slate-900 leading-tight">45%</span>
                        <span className="text-xs text-slate-500 font-bold block mt-0.5 leading-tight">Increase in Efficiency</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-[#22C55E] shrink-0 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" /></svg>
                      </div>
                      <div>
                        <span className="block text-2xl font-black text-slate-900 leading-tight">60%</span>
                        <span className="text-xs text-slate-500 font-bold block mt-0.5 leading-tight">Reduction in Admin Time</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-[#22C55E] shrink-0 mt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" /></svg>
                      </div>
                      <div>
                        <span className="block text-2xl font-black text-slate-900 leading-tight">99.9%</span>
                        <span className="text-xs text-slate-500 font-bold block mt-0.5 leading-tight">System Uptime</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* ==================================================
      SECTION 3 — FILTER BAR
      ================================================== */}
      <section className="py-8 bg-white border-y border-slate-100 scroll-mt-24 text-left">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="flex flex-wrap items-center gap-3 font-sans">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px] max-w-[260px]">
              <input 
                type="text" 
                placeholder="Search case studies..." 
                className="w-full pl-3 pr-8 py-2 bg-white text-slate-700 text-sm border border-slate-200 rounded-[10px] outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            </div>

            {/* Industry */}
            <select 
              className="px-3 py-2 bg-white text-slate-700 text-sm border border-slate-200 rounded-[10px] outline-none cursor-pointer hover:border-slate-300" 
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            >
              <option value="">All Industries</option>
              {filterOptions.industries.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
            </select>

            {/* Technology */}
            <select 
              className="px-3 py-2 bg-white text-slate-700 text-sm border border-slate-200 rounded-[10px] outline-none cursor-pointer hover:border-slate-300" 
              value={technology}
              onChange={(e) => setTechnology(e.target.value)}
            >
              <option value="">All Technologies</option>
              {filterOptions.technologies.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>

            {/* Service */}
            <select 
              className="px-3 py-2 bg-white text-slate-700 text-sm border border-slate-200 rounded-[10px] outline-none cursor-pointer hover:border-slate-300" 
              value={service}
              onChange={(e) => setService(e.target.value)}
            >
              <option value="">All Services</option>
              {filterOptions.services.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Years */}
            <select 
              className="px-3 py-2 bg-white text-slate-700 text-sm border border-slate-200 rounded-[10px] outline-none cursor-pointer hover:border-slate-300" 
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              <option value="">All Years</option>
              {filterOptions.years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>

            {/* Sort By */}
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0">Sort by:</span>
              <select 
                className="px-3 py-2 bg-white text-slate-700 text-sm border border-slate-200 rounded-[10px] outline-none cursor-pointer hover:border-slate-300" 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="latest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title_asc">Title A-Z</option>
                <option value="team_size">Largest Team</option>
              </select>
            </div>
          </div>

          {/* Active Filters Clear Button */}
          {(search || industry || technology || service || year || country) && (
            <div className="flex items-center gap-2 pt-3 text-xs">
              <span className="text-slate-500 font-medium">Active Filters:</span>
              <button 
                onClick={() => {
                  setSearch(''); setIndustry(''); setTechnology(''); 
                  setService(''); setYear(''); setCountry(''); setSortBy('latest');
                }} 
                className="px-2.5 py-1 bg-blue-100 hover:bg-blue-200 text-[#1D4ED8] font-bold rounded-[6px] transition-colors cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ==================================================
      SECTION 4 — CASE STUDY GRID
      ================================================== */}
      <section className="py-20 bg-white">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          {isListLoading ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-96 rounded-[24px] bg-slate-100 animate-pulse border border-slate-100" />
              ))}
            </div>
          ) : caseStudies.length === 0 ? (
            <div className="card p-16 text-center max-w-lg mx-auto">
              <span className="text-5xl block mb-4">🔍</span>
              <h3 className="text-xl font-bold text-slate-800">No Projects Found</h3>
              <p className="text-slate-500 text-sm mt-1">Try adjusting your search queries or clear your filters.</p>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 text-left">
                {caseStudies.map((cs) => {
                  // Dynamic industry badge styling
                  let badgeClass = 'bg-slate-700 text-white';
                  if (cs.industry?.toLowerCase() === 'e-commerce') badgeClass = 'bg-blue-600 text-white';
                  else if (cs.industry?.toLowerCase() === 'fintech') badgeClass = 'bg-[#10b981] text-white';
                  else if (cs.industry?.toLowerCase() === 'education') badgeClass = 'bg-indigo-600 text-white';
                  else if (cs.industry?.toLowerCase() === 'healthcare') badgeClass = 'bg-emerald-600 text-white';
                  else if (cs.industry?.toLowerCase() === 'real estate') badgeClass = 'bg-slate-800 text-white';

                  return (
                    <Link 
                      key={cs.id} 
                      to={`/case-studies/${cs.slug}`} 
                      className="group bg-white rounded-[20px] border border-slate-155 shadow-sm hover:shadow-xl hover:border-slate-200/60 overflow-hidden transition-all duration-300 flex flex-col h-full hover:-translate-y-1"
                    >
                      {/* Image Area */}
                      <div className="relative h-44 overflow-hidden bg-slate-50">
                        <img 
                          src={cs.thumbnail || "https://placehold.co/600x400/1D4ED8/white?text=AppZ+Makers"} 
                          alt={cs.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          loading="lazy"
                        />
                        <div className="absolute top-4 right-4">
                          <span className={`px-2 py-0.5 text-xs font-bold uppercase tracking-wider rounded-[4px] ${badgeClass}`}>
                            {cs.industry}
                          </span>
                        </div>
                      </div>

                      {/* Text Details Area */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#1D4ED8] transition-colors leading-snug line-clamp-2">
                            {cs.title}
                          </h4>
                          <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed">
                            {cs.challenge || cs.short_description || "Dynamic enterprise system re-architecture and digital transformation solution."}
                          </p>

                          {/* Technology chips */}
                          {cs.technology && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {cs.technology.split(',').slice(0, 3).map((tech, idx) => (
                                <span key={idx} className="px-2 py-0.5 bg-slate-50 text-slate-600 border border-slate-200 text-xs font-semibold rounded-[4px]">
                                  {tech.trim()}
                                </span>
                              ))}
                              {cs.technology.split(',').length > 3 && (
                                <span className="px-1.5 py-0.5 bg-blue-50 text-[#1D4ED8] text-xs font-semibold rounded-[4px]">
                                  +{cs.technology.split(',').length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Footer read study action */}
                        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold">
                          <span className="text-slate-400 font-medium">
                            {cs.completion_date ? new Date(cs.completion_date).getFullYear() : '2024'} • {cs.country || 'Global'}
                          </span>
                          <span className="text-[#1D4ED8] group-hover:translate-x-1 transition-transform duration-200 inline-flex items-center gap-1">
                            Read Case Study <FaArrowRight size={10} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* View All Case Studies link */}
              <div className="flex justify-center pt-6">
                <button 
                  onClick={() => setLimit((prev) => prev + 4)}
                  className="text-sm font-bold text-[#1D4ED8] hover:text-blue-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer hover:underline"
                >
                  View All Case Studies <FaArrowRight size={12} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================================================
      SECTION 5 — INTERACTIVE SHOWCASE
      ================================================== */}
      <section className="py-20 bg-white">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="bg-[#f8fafc] border border-slate-100 rounded-[32px] p-6 sm:p-10 shadow-sm grid lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Tabs List Column (Left) */}
            <div className="lg:col-span-3 flex flex-col justify-start border-r border-slate-200/60 pr-4 space-y-2 text-left">
              {['Overview', 'The Challenge', 'Our Approach', 'Solution', 'Results', 'Gallery', 'Testimonial'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold transition-all ${
                    activeTab === tab 
                      ? 'bg-blue-50 text-[#1D4ED8] border-l-4 border-[#1D4ED8]' 
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Dynamic Content Panel Column (Center) */}
            <div className="lg:col-span-5 flex flex-col justify-between text-left px-4 space-y-6">
              <div className="space-y-4">
                <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  SmartCare Hospital Management System
                </h4>
                
                {/* Active Tab Content Switcher */}
                {activeTab === 'Overview' && (
                  <div className="space-y-5">
                    <p className="text-slate-600 text-sm leading-relaxed">
                      SmartCare is an all-in-one hospital management solution designed to automate operations, improve patient experience, and enhance data-driven decision making.
                    </p>
                    
                    {/* Metadata Sub-grid */}
                    <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200/50 text-sm">
                      <div>
                        <span className="block text-slate-400 font-semibold tracking-wider uppercase text-xs">Industry</span>
                        <span className="font-extrabold text-slate-800 block mt-1">Healthcare</span>
                      </div>
                      <div>
                        <span className="block text-slate-400 font-semibold tracking-wider uppercase text-xs">Country</span>
                        <span className="font-extrabold text-slate-800 block mt-1 inline-flex items-center gap-1">
                          <span>🇱🇰</span> Sri Lanka
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400 font-semibold tracking-wider uppercase text-xs">Duration</span>
                        <span className="font-extrabold text-slate-800 block mt-1">6 Months</span>
                      </div>
                    </div>

                    {/* Services and Tech */}
                    <div className="space-y-4 text-sm">
                      <div>
                        <span className="block text-slate-400 font-semibold tracking-wider uppercase text-xs mb-2">Services Used</span>
                        <div className="flex flex-wrap gap-2">
                          {['Web Development', 'UI/UX Design', 'QA Testing'].map((srv, idx) => (
                            <span key={idx} className="px-2.5 py-1 bg-white text-slate-700 font-bold border border-slate-200 rounded-[6px]">
                              {srv}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-slate-400 font-semibold tracking-wider uppercase text-xs mb-2">Technologies</span>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-2.5 py-1 bg-white text-slate-700 font-bold border border-slate-200 rounded-[6px] inline-flex items-center gap-1">
                            <SiReact className="text-[#61DAFB]" /> React
                          </span>
                          <span className="px-2.5 py-1 bg-white text-slate-700 font-bold border border-slate-200 rounded-[6px] inline-flex items-center gap-1">
                            <SiNodedotjs className="text-[#339933]" /> Node.js
                          </span>
                          <span className="px-2.5 py-1 bg-white text-slate-700 font-bold border border-slate-200 rounded-[6px] inline-flex items-center gap-1">
                            <SiExpress className="text-black" /> Express.js
                          </span>
                          <span className="px-2.5 py-1 bg-white text-slate-700 font-bold border border-slate-200 rounded-[6px] inline-flex items-center gap-1">
                            <SiMysql className="text-[#4479A1]" /> MySQL
                          </span>
                          <span className="px-2.5 py-1 bg-white text-slate-700 font-bold border border-slate-200 rounded-[6px] inline-flex items-center gap-1">
                            <SiReact className="text-[#61DAFB]" /> TailwindCSS
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'The Challenge' && (
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Prior to our intervention, patient registrations were recorded manually on paper charts, leading to queue delays averaging over 45 minutes and frequent transcription errors. The hospital staff was overwhelmed with manual tracking, and slow billing invoicing created significant operational bottlenecks.
                  </p>
                )}

                {activeTab === 'Our Approach' && (
                  <p className="text-slate-600 text-sm leading-relaxed">
                    We designed a user-centric digital journey for both patients and medical personnel. Our team spent two weeks auditing the existing hospital flows before drafting the database schemas and modular React layouts. We prioritised clinical data accessibility and security compliant with medical standards.
                  </p>
                )}

                {activeTab === 'Solution' && (
                  <p className="text-slate-600 text-sm leading-relaxed">
                    We engineered a custom web portal with separate dashboard layouts for patients, doctors, and administrators. The frontend features patient booking calendars, doctors have responsive EMR tracking panels, and administrators have billing invoicing queues linked with automated notifications.
                  </p>
                )}

                {activeTab === 'Results' && (
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Check-in time dropped from 45 minutes to under 10 minutes. Transcription errors were completely eliminated. Automated invoicing saved billing departments 60% of administrative time weekly while maintaining 99.9% application uptime.
                  </p>
                )}

                {activeTab === 'Gallery' && (
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Explore screenshots of the dashboard interface, registration kiosk layout, and the invoicing templates. Scroll to see the gallery grid or click Read Full Case Study.
                  </p>
                )}

                {activeTab === 'Testimonial' && (
                  <div className="space-y-4">
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed italic border-l-2 border-blue-500 pl-3">
                      "AppZ Makers delivered beyond our expectations. The system they built has improved our operations significantly."
                    </p>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
                        <img src="https://placehold.co/100x100/1D4ED8/white?text=NP" alt="Dr. Nimal Perera" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="block text-sm font-bold text-slate-900">Dr. Nimal Perera</span>
                        <span className="text-xs text-slate-400 font-semibold block uppercase">CEO, MediCare Plus</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <Link 
                to="/case-studies/smartcare-hospital-management"
                className="w-fit px-5 py-3 rounded-[10px] text-sm font-bold text-white bg-[#1D4ED8] hover:bg-blue-800 transition-colors shadow-sm inline-flex items-center gap-1.5"
              >
                Read Full Case Study <FaArrowRight size={10} />
              </Link>
            </div>

            {/* Collage of screens Mockup Column (Right) */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center relative min-h-[300px]">
              {/* Layered devices container */}
              <div className="relative w-full max-w-[280px] aspect-[4/3] flex items-center justify-center">
                {/* Tablet view background */}
                <div className="bg-[#1e293b] border-4 border-[#334155] rounded-xl shadow-lg w-56 aspect-[4/3] overflow-hidden absolute left-2 top-2 z-10">
                  <img src="https://placehold.co/800x600/1D4ED8/white?text=SmartCare+Dashboard" alt="Tablet app screen" className="w-full h-full object-cover" />
                </div>
                
                {/* Mobile view foreground overlapping */}
                <div className="bg-[#1e293b] border-[3px] border-[#334155] rounded-lg shadow-xl w-20 aspect-[9/19] overflow-hidden absolute right-6 bottom-0 z-20">
                  <img src="https://placehold.co/400x850/10b981/white?text=Patient+App" alt="Patient app screen" className="w-full h-full object-cover" />
                </div>

                {/* Second Mobile view overlapping */}
                <div className="bg-[#1e293b] border-[3px] border-[#334155] rounded-lg shadow-xl w-20 aspect-[9/19] overflow-hidden absolute right-16 -bottom-6 z-25">
                  <img src="https://placehold.co/400x850/4f46e5/white?text=Doctor+App" alt="Doctor app screen" className="w-full h-full object-cover" />
                </div>
              </div>

              {/* Bottom Thumbnail screens row */}
              <div className="flex gap-1.5 mt-8 w-full justify-center">
                {[1, 2, 3, 4].map((num) => (
                  <div key={num} className="w-11 h-8 rounded border border-slate-200 overflow-hidden bg-white shrink-0">
                    <img src={`https://placehold.co/100x80/1D4ED8/white?text=S${num}`} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
                {/* Plus Screens */}
                <div className="w-11 h-8 rounded border border-slate-200 bg-slate-900/60 relative flex items-center justify-center text-xs font-black text-white shrink-0 cursor-pointer hover:bg-slate-900 transition-colors">
                  +0 More
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================
      SECTION 5.5 — STATS NUMBERS ROW
      ================================================== */}
      <section className="py-8 bg-slate-50 border-y border-slate-100/80">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="flex flex-wrap items-center justify-around gap-6 text-slate-800 text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                <FaLaptopCode size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-955 leading-tight">250+</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Projects Delivered</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <FaGlobe size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-955 leading-tight">20+</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Industries Served</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                <FaGlobe size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-955 leading-tight">15+</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Countries</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 shrink-0">
                <FaStar size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-955 leading-tight">98%</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Client Satisfaction</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-sky-50 flex items-center justify-center text-sky-600 shrink-0">
                <FaClock size={18} />
              </div>
              <div>
                <span className="block text-lg sm:text-xl font-black text-slate-955 leading-tight">45 Days</span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-0.5">Avg Delivery Time</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
      SECTION 6 — TECHNOLOGIES USED
      ================================================== */}
      <section className="py-20 bg-white">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900">Technologies We Work With</h2>
          </div>

          <div className="flex flex-wrap justify-center gap-8 max-w-5xl mx-auto">
            {techStack.map((tech) => {
              const IconComp = tech.icon;
              return (
                <div 
                  key={tech.name} 
                  className="flex flex-col items-center justify-center w-20 group"
                >
                  <div className="w-16 h-16 rounded-full bg-slate-50 shadow-sm hover:shadow-md border border-slate-100 flex items-center justify-center transition-all duration-200 hover:-translate-y-1">
                    <IconComp 
                      className="text-2xl transition-transform group-hover:scale-110 duration-200" 
                      style={{ color: tech.color }} 
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 tracking-tight mt-2.5 block text-center leading-none">{tech.name}</span>
                </div>
              );
            })}
          </div>

          {/* View All link */}
          <div className="flex justify-center pt-10">
            <button className="text-sm font-bold text-[#1D4ED8] hover:text-blue-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer hover:underline">
              View All Technologies <FaArrowRight size={12} />
            </button>
          </div>
        </div>
      </section>

      {/* ==================================================
      SECTION 7 — CLIENT TESTIMONIALS
      ================================================== */}
      <section className="py-20 bg-white">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="text-center max-w-2xl mx-auto mb-16 relative">
            <h2 className="text-3xl font-extrabold text-slate-900">What Our Clients Say</h2>
            
            {/* Slider controls (visual placeholders) */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 hidden md:flex gap-2">
              <button 
                onClick={handlePrevTestimonial}
                className="p-2.5 bg-slate-50 border border-slate-200 rounded-full text-slate-500 hover:bg-[#1D4ED8] hover:text-white transition-colors cursor-pointer"
              >
                <FaChevronLeft size={10} />
              </button>
              <button 
                onClick={handleNextTestimonial}
                className="p-2.5 bg-slate-50 border border-slate-200 rounded-full text-slate-500 hover:bg-[#1D4ED8] hover:text-white transition-colors cursor-pointer"
              >
                <FaChevronRight size={10} />
              </button>
            </div>
          </div>

          {/* Testimonial Cards Grid */}
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
            {testimonials.map((t) => (
              <div key={t.id} className="bg-white border border-slate-100 p-6 rounded-[24px] shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow">
                <div className="space-y-4">
                  {/* Header metadata */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-[#1D4ED8] font-bold text-sm shrink-0">
                      {t.company[0]}
                    </div>
                    <div>
                      <h5 className="font-extrabold text-slate-900 text-sm leading-none">{t.company}</h5>
                      <span className="text-xs text-slate-400 font-bold block mt-1 uppercase tracking-wider">
                        {t.id === 1 ? 'Healthcare' : t.id === 2 ? 'Education' : 'Fintech'}
                      </span>
                    </div>
                    {/* Star ratings */}
                    <div className="flex gap-0.5 ml-auto shrink-0">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <FaStar key={i} className="text-yellow-400 text-sm" />
                      ))}
                    </div>
                  </div>

                  {/* Review Text */}
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed italic">
                    "{t.review}"
                  </p>
                </div>

                {/* Client Profile */}
                <div className="flex items-center gap-3 pt-4 mt-6 border-t border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-slate-200 overflow-hidden shrink-0">
                    <img src={t.photo} alt={t.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h6 className="font-extrabold text-slate-900 text-sm leading-none">{t.name}</h6>
                    <span className="text-xs text-slate-500 font-semibold block mt-0.5">{t.position}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Slider Dots */}
          <div className="flex justify-center gap-1.5 pt-8">
            <span className="w-4 h-1.5 rounded-full bg-blue-600"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span>
          </div>
        </div>
      </section>

      {/* ==================================================
      SECTION 8 — PROJECT GALLERY
      ================================================== */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">Project Gallery</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
            {[
              'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80',
              'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80',
              'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=400&q=80',
              'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=80',
              'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=400&q=80'
            ].map((url, idx) => (
              <div key={idx} className="rounded-2xl overflow-hidden border border-slate-200/60 aspect-[4/3] shadow-sm hover:shadow-md transition-shadow bg-slate-100">
                <img src={url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
            
            {/* View All Card */}
            <Link 
              to="/portfolio" 
              className="rounded-2xl border-2 border-[#1D4ED8] bg-white hover:bg-slate-50 flex flex-col items-center justify-center gap-1.5 aspect-[4/3] group transition-colors cursor-pointer text-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-[#1D4ED8] group-hover:scale-110 transition-transform"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>
              <span className="text-xs font-black text-[#1D4ED8] leading-tight block">View All<br />Gallery →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ==================================================
      SECTION 9 — BUSINESS IMPACT THAT MATTERS
      ================================================== */}
      <section className="py-20 bg-slate-50 border-y border-slate-100/80">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center text-left">
            {/* Title column */}
            <div className="lg:col-span-4 space-y-2">
              <h2 className="text-3xl font-black text-slate-900 leading-tight">
                Business Impact<br />That Matters
              </h2>
            </div>

            {/* Metrics column */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                
                <div className="bg-white p-4 rounded-[20px] shadow-sm border border-slate-155 text-left flex flex-col justify-between aspect-square">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.75.75A1.95 1.95 0 0 0 12 16.5c1.03 0 1.9-.693 2.166-1.638m-2.166-4.362A1.95 1.95 0 0 0 9.834 9.5c0 1.03.693 1.9 1.638 2.166m3-3.696L13.5 7.5A1.95 1.95 0 0 0 12 6.5c-1.03 0-1.9.693-2.166 1.638m2.166 4.362A1.95 1.95 0 0 0 14.166 14.5c0 1.03-.693 1.9-1.638 2.166M12 18.75V21m-6-6h12" /></svg>
                  </div>
                  <div className="mt-4">
                    <span className="block text-xl sm:text-2xl font-black text-slate-955 leading-none">$2.5M+</span>
                    <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-1 leading-tight">Revenue Generated</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-[20px] shadow-sm border border-slate-155 text-left flex flex-col justify-between aspect-square">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <FaUsers size={14} />
                  </div>
                  <div className="mt-4">
                    <span className="block text-xl sm:text-2xl font-black text-slate-955 leading-none">350K+</span>
                    <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-1 leading-tight">Users Impacted</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-[20px] shadow-sm border border-slate-155 text-left flex flex-col justify-between aspect-square">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" /></svg>
                  </div>
                  <div className="mt-4">
                    <span className="block text-xl sm:text-2xl font-black text-slate-955 leading-none">60%</span>
                    <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-1 leading-tight">Cost Reduction</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-[20px] shadow-sm border border-slate-155 text-left flex flex-col justify-between aspect-square">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" /></svg>
                  </div>
                  <div className="mt-4">
                    <span className="block text-xl sm:text-2xl font-black text-slate-955 leading-none">45%</span>
                    <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-1 leading-tight">Process Automation</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-[20px] shadow-sm border border-slate-155 text-left flex flex-col justify-between aspect-square">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" /></svg>
                  </div>
                  <div className="mt-4">
                    <span className="block text-xl sm:text-2xl font-black text-slate-955 leading-none">99.9%</span>
                    <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider block mt-1 leading-tight">System Reliability</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
      SECTION 10 — CTA
      ================================================== */}
      <section className="py-20 bg-white">
        <div className="container-custom px-6 sm:px-8 max-w-[1280px]">
          <div className="bg-gradient-to-r from-blue-600 to-[#10b981] rounded-[32px] p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl flex flex-wrap justify-between items-center gap-6 text-left">
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-10"></div>
            
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shrink-0 shadow-lg">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75v-4.5m0 4.5h4.5m-4.5 0 6-6M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" /></svg>
              </div>
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight">
                  Have a Project in Mind?
                </h2>
                <p className="text-slate-100 text-base max-w-md font-medium mt-1">
                  Let's build something amazing together.
                </p>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap gap-4">
              <Link 
                to="/project-enquiry" 
                className="px-6 py-3.5 rounded-[12px] text-sm font-semibold text-[#1D4ED8] bg-white hover:bg-slate-50 transition-colors shadow-md flex items-center gap-1.5"
              >
                Book a Consultation <FaArrowRight size={12} />
              </Link>
              <Link 
                to="/quotation" 
                className="px-6 py-3.5 rounded-[12px] text-sm font-semibold text-white bg-transparent hover:bg-white/10 transition-colors border border-white/40 flex items-center gap-1.5"
              >
                Request a Quote <FaArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
