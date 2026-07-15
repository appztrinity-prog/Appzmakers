import { motion } from 'framer-motion';
import { 
  FaLightbulb, FaShieldHalved, FaStar, FaUserGroup, FaRocket, FaArrowTrendUp,
  FaBolt, FaUsers, FaChartSimple, FaGlobe, FaBullseye, FaEye
} from 'react-icons/fa6';
import { aboutCoreValues } from '../../data/aboutPageData';

const valueIcons = { 
  FaLightbulb, FaShieldHalved, FaStar, FaUserGroup, FaRocket, FaArrowTrendUp 
};

export default function AboutOverview({ sections }) {
  const mission = sections?.mission;
  const vision = sections?.vision;
  
  return (
    <section id="overview" className="scroll-mt-44 section-padding bg-slate-50">
      <div className="container-custom">
        {/* Mission and Vision Split */}
        <div className="grid lg:grid-cols-2 gap-8 mb-20">
          {/* Mission Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 flex flex-col md:flex-row border border-slate-100"
          >
            {/* Image side */}
            <div className="md:w-5/12 h-64 md:h-auto relative">
              <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&q=80" alt="Mission" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-[#122E8D]/30 mix-blend-multiply" />
              <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-[#122E8D] to-transparent opacity-90" />
              {/* Blue angle decoration */}
              <div className="absolute bottom-0 left-0 w-full h-1/3 bg-[#122E8D] z-10" style={{ clipPath: 'polygon(0 100%, 100% 100%, 0 0)' }} />
              <div className="absolute bottom-0 left-0 w-full h-1/2 bg-[#0B1E61]/80 z-10" style={{ clipPath: 'polygon(0 100%, 40% 100%, 0 20%)' }} />
            </div>
            {/* Content side */}
            <div className="md:w-7/12 p-8 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-full bg-[#122E8D] text-white flex items-center justify-center text-xl shadow-lg shadow-[#122E8D]/30">
                  <FaBullseye />
                </div>
                {/* Dots decor */}
                <div className="grid grid-cols-4 gap-1.5 opacity-20 text-[#122E8D]">
                  {Array(16).fill(0).map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-current" />)}
                </div>
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-4">Our <span className="text-[#122E8D]">Mission</span></h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-8 flex-grow">
                {mission?.content || "To deliver innovative software solutions that empower businesses through technology, automation, and digital transformation. We are committed to creating exceptional value for our clients by combining expertise, creativity, and a relentless focus on quality."}
              </p>
              
              <div className="grid grid-cols-3 gap-2 pt-6 border-t border-slate-100 mt-auto">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                  <FaBolt className="text-[#122E8D] text-base" /> Innovate
                </div>
                <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                  <FaUsers className="text-[#122E8D] text-base" /> Empower
                </div>
                <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                  <FaChartSimple className="text-[#122E8D] text-base" /> Excel
                </div>
              </div>
            </div>
          </motion.div>

          {/* Vision Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 flex flex-col md:flex-row-reverse border border-slate-100"
          >
             {/* Image side */}
             <div className="md:w-5/12 h-64 md:h-auto relative">
              <img src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80" alt="Vision" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-[#48D0B3]/30 mix-blend-multiply" />
              <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-[#48D0B3] to-transparent opacity-90" />
               {/* Green angle decoration */}
               <div className="absolute bottom-0 right-0 w-full h-1/3 bg-[#48D0B3] z-10" style={{ clipPath: 'polygon(100% 100%, 0 100%, 100% 0)' }} />
               <div className="absolute bottom-0 right-0 w-full h-1/2 bg-[#2D8D78]/80 z-10" style={{ clipPath: 'polygon(100% 100%, 60% 100%, 100% 20%)' }} />
            </div>
            {/* Content side */}
            <div className="md:w-7/12 p-8 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-full bg-[#48D0B3] text-white flex items-center justify-center text-xl shadow-lg shadow-[#48D0B3]/40">
                  <FaEye />
                </div>
                {/* Dots decor */}
                <div className="grid grid-cols-4 gap-1.5 opacity-30 text-[#48D0B3]">
                  {Array(16).fill(0).map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-current" />)}
                </div>
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-4">Our <span className="text-[#48D0B3]">Vision</span></h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-8 flex-grow">
                {vision?.content || "To be a trusted global technology partner, helping organizations innovate, scale, and succeed in a digital-first world. We envision a future where technology creates endless opportunities and a better tomorrow for businesses and communities."}
              </p>
              
              <div className="grid grid-cols-3 gap-2 pt-6 border-t border-slate-100 mt-auto">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                  <FaGlobe className="text-[#48D0B3] text-base" /> Global
                </div>
                <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                  <FaRocket className="text-[#48D0B3] text-base" /> Transform
                </div>
                <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                  <FaShieldHalved className="text-[#48D0B3] text-base" /> Trust
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Core Values Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Our <span className="text-[#122E8D]">Values</span></h2>
          <p className="text-slate-500 max-w-2xl mx-auto">The core principles that guide everything we do and define who we are.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {aboutCoreValues.map((item, i) => {
            const Icon = valueIcons[item.icon] || FaLightbulb;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-slate-100 p-8 shadow-lg shadow-slate-200/40 flex flex-col sm:flex-row items-start gap-5 transition-transform hover:-translate-y-1"
              >
                <div className={`shrink-0 w-16 h-16 rounded-full flex items-center justify-center text-3xl ${item.bg} ${item.color}`}>
                  <Icon />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-slate-900 mb-2">{item.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
