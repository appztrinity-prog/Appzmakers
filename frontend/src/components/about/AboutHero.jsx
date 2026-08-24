import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaEnvelope, FaBriefcase, FaChartSimple, FaUserGroup } from 'react-icons/fa6';
import { aboutHero } from '../../data/aboutPageData';

export default function AboutHero() {
  return (
    <section className="relative w-full bg-[#071426] overflow-hidden lg:h-[450px] flex items-center">
      {/* Decorative Chevron Pattern Background */}
      <div 
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
          backgroundSize: '40px 20px'
        }}
      />
      
      {/* Glow Effects */}
      <div className="absolute top-1/2 left-[25%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#45D0B5] opacity-[0.05] blur-[80px] rounded-full pointer-events-none" />
      
      <div className="container-custom w-full relative z-10 grid lg:grid-cols-2 h-full items-center py-16 lg:py-0">
        
        {/* Left Content */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full lg:pr-10"
        >
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm font-medium mb-6">
            <Link to="/" className="text-[#45D0B5] hover:brightness-110 transition-colors">Home</Link>
            <span className="text-[#D8E5F2]/50">{'>'}</span>
            <span className="text-[#FFFFFF]">About Us</span>
          </nav>

          {/* Badge */}
          <div className="inline-block rounded-full border border-[#45D0B5] px-4 py-1.5 mb-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#45D0B5]">
              ABOUT APPZ MAKERS
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#FFFFFF] leading-[1.1] tracking-tight">
            Building Solutions.<br />
            <span className="text-[#45D0B5]">Empowering Growth.</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg text-[#D8E5F2] leading-relaxed max-w-lg">
            We deliver innovative software solutions that help businesses grow through technology, automation and digital transformation.
          </p>

          {/* Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#overview" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#45D0B5] px-6 py-3.5 text-sm font-bold text-[#071426] shadow-lg shadow-[#45D0B5]/20 transition-all hover:-translate-y-0.5 hover:brightness-110">
              Explore Company <FaArrowRight className="text-xs" />
            </a>
            <Link to="/about/contact" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-transparent px-6 py-3.5 text-sm font-bold text-[#FFFFFF] transition-all hover:border-white/40 hover:bg-white/5">
              <FaEnvelope /> Contact Us
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Image and angled shapes */}
      <div className="hidden lg:block absolute top-0 right-0 w-[55%] h-full z-0 overflow-visible">
        {/* Angled background elements to create the teal/cyan ribbon effect */}
        <div className="absolute inset-0 bg-[#45D0B5] z-10" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }} />
        <div className="absolute inset-0 bg-[#0D1B2A] z-10" style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }} />
        
        {/* Main Image Container */}
        <div 
          className="absolute inset-0 z-20 bg-[#071426]"
          style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
        >
          <img 
            src={aboutHero.image} 
            alt="AppZ Makers Building" 
            className="w-full h-full object-cover"
          />
          {/* Subtle overlay on image to make it look premium and blend naturally */}
          <div className="absolute inset-0 bg-[#071426]/20 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#071426]/40" />
        </div>

      </div>
    </section>
  );
}
