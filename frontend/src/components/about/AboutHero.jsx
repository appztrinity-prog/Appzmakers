import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaEnvelope, FaBriefcase, FaChartSimple, FaUserGroup } from 'react-icons/fa6';
import { aboutHero } from '../../data/aboutPageData';

export default function AboutHero() {
  return (
    <section className="relative w-full bg-slate-900 overflow-hidden lg:h-[600px] flex items-center">
      {/* Decorative Chevron Pattern Background */}
      <div 
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
          backgroundSize: '40px 20px'
        }}
      />
      <div className="absolute top-10 left-10 w-2 h-2 rounded-full bg-slate-700 shadow-[20px_0_0_0_#334155,0_20px_0_0_#334155,20px_20px_0_0_#334155]" />
      
      <div className="container-custom relative z-10 grid lg:grid-cols-2 h-full items-center py-16 lg:py-0">
        
        {/* Left Content */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full lg:pr-10"
        >
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm font-medium mb-6">
            <Link to="/" className="text-[#48D0B3] hover:text-[#5CE2C6] transition-colors">Home</Link>
            <span className="text-white/50">{'>'}</span>
            <span className="text-white">About Us</span>
          </nav>

          {/* Badge */}
          <div className="inline-block rounded-full border border-[#48D0B3] px-4 py-1.5 mb-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#48D0B3]">
              ABOUT APPZ MAKERS
            </span>
          </div>

          {/* Title */}
          <h1 className="text-5xl sm:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
            Building Solutions.<br />
            <span className="text-[#48D0B3]">Empowering Growth.</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg text-slate-300 leading-relaxed">
            We deliver innovative software solutions that help businesses grow through technology, automation and digital transformation.
          </p>

          {/* Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#overview" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#48D0B3] px-6 py-3.5 text-sm font-bold text-[#061545] shadow-lg shadow-[#48D0B3]/20 transition-all hover:-translate-y-0.5 hover:bg-[#5CE2C6]">
              Explore Company <FaArrowRight />
            </a>
            <Link to="/about/contact" className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-transparent px-6 py-3.5 text-sm font-bold text-white transition-all hover:border-white/40 hover:bg-white/5">
              <FaEnvelope /> Contact Us
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Image and angled shapes */}
      <div className="hidden lg:block absolute top-0 right-0 w-[55%] h-full z-0 overflow-visible">
        {/* Angled background elements to create the teal/blue ribbon effect */}
        <div className="absolute inset-0 bg-[#48D0B3] z-10" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }} />
        <div className="absolute inset-0 bg-slate-800 z-10" style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }} />
        
        {/* Main Image Container */}
        <div 
          className="absolute inset-0 z-20"
          style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
        >
          <img 
            src={aboutHero.image} 
            alt="AppZ Makers Building" 
            className="w-full h-full object-cover"
          />
          {/* Subtle overlay on image to make it look premium */}
          <div className="absolute inset-0 bg-slate-900/20 mix-blend-multiply" />
        </div>

      </div>
    </section>
  );
}
