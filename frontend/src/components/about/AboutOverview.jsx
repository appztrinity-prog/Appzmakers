import { motion } from 'framer-motion';
import { 
  FaLightbulb, FaShieldHalved, FaStar, FaUserGroup, FaRocket, FaArrowTrendUp,
  FaBolt, FaUsers, FaChartSimple, FaGlobe, FaBullseye, FaEye
} from 'react-icons/fa6';
import { useQuery } from '@tanstack/react-query';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { aboutCoreValues } from '../../data/aboutPageData';
import { resolveMediaUrl } from '../../utils/mediaUrl';

const valueIcons = { 
  FaLightbulb, FaShieldHalved, FaStar, FaUserGroup, FaRocket, FaArrowTrendUp, FaBolt, FaUsers, FaChartSimple, FaGlobe 
};

const defaultMissionPoints = ['Innovate', 'Empower', 'Excel'];
const defaultVisionPoints = ['Global', 'Transform', 'Trust'];

const missionIcons = [FaBolt, FaUsers, FaChartSimple];
const visionIcons = [FaGlobe, FaRocket, FaShieldHalved];

const defaultColorPalette = [
  { bg: 'bg-blue-50', color: 'text-blue-600', icon: 'FaLightbulb' },
  { bg: 'bg-green-50', color: 'text-green-600', icon: 'FaShieldHalved' },
  { bg: 'bg-purple-50', color: 'text-purple-600', icon: 'FaStar' },
  { bg: 'bg-orange-50', color: 'text-orange-500', icon: 'FaUserGroup' },
  { bg: 'bg-blue-50', color: 'text-blue-500', icon: 'FaRocket' },
  { bg: 'bg-green-50', color: 'text-green-500', icon: 'FaArrowTrendUp' },
];

export default function AboutOverview({ sections }) {
  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);

  const missionTitle = settings.missionTitle || sections?.mission?.title || 'Our Mission';
  const missionContent =
    settings.missionContent ||
    sections?.mission?.content ||
    'To deliver innovative software solutions that empower businesses through technology, automation, and digital transformation. We are committed to creating exceptional value for our clients by combining expertise, creativity, and a relentless focus on quality.';

  const visionTitle = settings.visionTitle || sections?.vision?.title || 'Our Vision';
  const visionContent =
    settings.visionContent ||
    sections?.vision?.content ||
    'To be a trusted global technology partner, helping organizations innovate, scale, and succeed in a digital-first world. We envision a future where technology creates endless opportunities and a better tomorrow for businesses and communities.';

  const valuesTitle = settings.valuesTitle || 'Our Values';
  const valuesSubtitle =
    settings.valuesSubtitle ||
    'The core principles that guide everything we do and define who we are.';

  const parsePoints = (points, fallback) => {
    if (!points) return fallback;
    if (Array.isArray(points)) return points.length ? points : fallback;
    if (typeof points === 'string') {
      try {
        const parsed = JSON.parse(points);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      } catch {
        const split = points.split(/[,|\n]+/).map((s) => s.trim()).filter(Boolean);
        if (split.length) return split;
      }
    }
    return fallback;
  };

  const parseValues = (val) => {
    if (!val) return aboutCoreValues;
    let list = val;
    if (typeof list === 'string') {
      try {
        list = JSON.parse(list);
      } catch {
        list = null;
      }
    }
    if (Array.isArray(list) && list.length > 0) {
      return list.filter((v) => v && (v.title || v.desc));
    }
    return aboutCoreValues;
  };

  const missionPoints = parsePoints(settings.missionPoints, defaultMissionPoints);
  const visionPoints = parsePoints(settings.visionPoints, defaultVisionPoints);
  const values = parseValues(settings.valuesItems);
  const missionImage = resolveMediaUrl(settings?.pageBanners?.mission);
  const visionImage = resolveMediaUrl(settings?.pageBanners?.vision);
  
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
            <div className="md:w-5/12 h-64 md:h-auto relative bg-gradient-to-br from-[#0c2e8a] via-[#133b9e] to-[#0B1E61]">
              {missionImage ? (
                <img src={missionImage} alt="Mission" className="w-full h-full object-cover" />
              ) : null}
              <div className="absolute inset-0 bg-[#0c2e8a]/30 mix-blend-multiply" />
              <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-[#0c2e8a] to-transparent opacity-90" />
              {/* Blue angle decoration */}
              <div className="absolute bottom-0 left-0 w-full h-1/3 bg-[#0c2e8a] z-10" style={{ clipPath: 'polygon(0 100%, 100% 100%, 0 0)' }} />
              <div className="absolute bottom-0 left-0 w-full h-1/2 bg-[#0B1E61]/80 z-10" style={{ clipPath: 'polygon(0 100%, 40% 100%, 0 20%)' }} />
            </div>
            {/* Content side */}
            <div className="md:w-7/12 p-8 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-full bg-[#0c2e8a] text-white flex items-center justify-center text-xl shadow-lg shadow-[#0c2e8a]/30">
                  <FaBullseye />
                </div>
                {/* Dots decor */}
                <div className="grid grid-cols-4 gap-1.5 opacity-20 text-[#0c2e8a]">
                  {Array(16).fill(0).map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-current" />)}
                </div>
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-4">{missionTitle}</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-8 flex-grow">
                {missionContent}
              </p>
              
              <div className="grid grid-cols-3 gap-2 pt-6 border-t border-slate-100 mt-auto">
                {missionPoints.map((point, idx) => {
                  const Icon = missionIcons[idx % missionIcons.length];
                  return (
                    <div key={idx} className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                      <Icon className="text-[#0c2e8a] text-base" /> {point}
                    </div>
                  );
                })}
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
             <div className="md:w-5/12 h-64 md:h-auto relative bg-gradient-to-br from-[#0c2e8a] via-[#1b5f7a] to-[#50d8af]">
              {visionImage ? (
                <img src={visionImage} alt="Vision" className="w-full h-full object-cover" />
              ) : null}
              <div className="absolute inset-0 bg-[#50d8af]/30 mix-blend-multiply" />
              <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-[#50d8af] to-transparent opacity-90" />
               {/* Green angle decoration */}
               <div className="absolute bottom-0 right-0 w-full h-1/3 bg-[#50d8af] z-10" style={{ clipPath: 'polygon(100% 100%, 0 100%, 100% 0)' }} />
               <div className="absolute bottom-0 right-0 w-full h-1/2 bg-[#2D8D78]/80 z-10" style={{ clipPath: 'polygon(100% 100%, 60% 100%, 100% 20%)' }} />
            </div>
            {/* Content side */}
            <div className="md:w-7/12 p-8 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-full bg-[#50d8af] text-white flex items-center justify-center text-xl shadow-lg shadow-[#50d8af]/40">
                  <FaEye />
                </div>
                {/* Dots decor */}
                <div className="grid grid-cols-4 gap-1.5 opacity-30 text-[#50d8af]">
                  {Array(16).fill(0).map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-current" />)}
                </div>
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-4">{visionTitle}</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-8 flex-grow">
                {visionContent}
              </p>
              
              <div className="grid grid-cols-3 gap-2 pt-6 border-t border-slate-100 mt-auto">
                {visionPoints.map((point, idx) => {
                  const Icon = visionIcons[idx % visionIcons.length];
                  return (
                    <div key={idx} className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                      <Icon className="text-[#50d8af] text-base" /> {point}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Core Values Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">{valuesTitle}</h2>
          {valuesSubtitle && <p className="text-slate-500 max-w-2xl mx-auto">{valuesSubtitle}</p>}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {values.map((item, i) => {
            const palette = defaultColorPalette[i % defaultColorPalette.length];
            const Icon = (item.icon && valueIcons[item.icon]) || (palette.icon && valueIcons[palette.icon]) || FaLightbulb;
            const bgClass = item.bg || palette.bg;
            const colorClass = item.color || palette.color;
            return (
              <motion.div
                key={item.title || i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-slate-100 p-8 shadow-lg shadow-slate-200/40 flex flex-col sm:flex-row items-start gap-5 transition-transform hover:-translate-y-1"
              >
                <div className={`shrink-0 w-16 h-16 rounded-full flex items-center justify-center text-3xl ${bgClass} ${colorClass}`}>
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
