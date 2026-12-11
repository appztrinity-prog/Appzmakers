import * as Fa from 'react-icons/fa';
import * as Fa6 from 'react-icons/fa6';
import { resolveMediaUrl } from '../../utils/mediaUrl';

const iconMap = {
  FaCode: Fa.FaCode,
  FaMobileAlt: Fa.FaMobileAlt,
  FaMobileScreenButton: Fa6.FaMobileScreenButton,
  FaCloud: Fa.FaCloud,
  FaBrain: Fa.FaBrain,
  FaPaintBrush: Fa.FaPaintBrush,
  FaPenRuler: Fa6.FaPenRuler,
  FaShieldAlt: Fa.FaShieldAlt,
  FaShieldHalved: Fa6.FaShieldHalved,
  FaUsers: Fa.FaUsers,
  FaProjectDiagram: Fa.FaProjectDiagram,
  FaTrophy: Fa.FaTrophy,
  FaGlobe: Fa.FaGlobe,
  FaAward: Fa.FaAward,
  FaHeadset: Fa.FaHeadset,
  FaStar: Fa.FaStar,
  FaRocket: Fa.FaRocket,
  FaCog: Fa.FaCog,
  FaGears: Fa6.FaGears,
  FaChartLine: Fa.FaChartLine,
  FaBullhorn: Fa6.FaBullhorn,
  FaPuzzlePiece: Fa6.FaPuzzlePiece,
  FaBookOpen: Fa6.FaBookOpen,
  FaCalendarDays: Fa6.FaCalendarDays,
  FaCheck: Fa.FaCheck,
  FaArrowRight: Fa.FaArrowRight,
  FaHeartbeat: Fa.FaHeartbeat,
  FaHeart: Fa6.FaHeart,
  FaHandHoldingHeart: Fa6.FaHandHoldingHeart,
  FaHandshake: Fa6.FaHandshake,
  FaHandsHelping: Fa.FaHandsHelping,
  FaLeaf: Fa6.FaLeaf,
  FaSeedling: Fa6.FaSeedling,
  FaTree: Fa6.FaTree,
  FaEarthAmericas: Fa6.FaEarthAmericas,
  FaLightbulb: Fa6.FaLightbulb,
  FaPeopleGroup: Fa6.FaPeopleGroup,
  FaLandmark: Fa.FaLandmark,
  FaStore: Fa.FaStore,
  FaGraduationCap: Fa.FaGraduationCap,
  FaIndustry: Fa.FaIndustry,
  FaBuilding: Fa.FaBuilding,
  FaHotel: Fa.FaHotel,
  FaTruck: Fa.FaTruck,
  FaQuoteLeft: Fa.FaQuoteLeft,
};

export default function DynamicIcon({ name, className = 'w-6 h-6' }) {
  if (typeof name === 'string' && /^(https?:\/\/|\/|uploads\/)/i.test(name.trim())) {
    return (
      <img
        src={resolveMediaUrl(name.trim())}
        alt=""
        className={`${className} object-contain`}
      />
    );
  }
  const Icon = iconMap[name] || Fa.FaCube;
  return <Icon className={className} />;
}
