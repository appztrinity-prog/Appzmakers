import * as Fa from 'react-icons/fa';
import * as Fa6 from 'react-icons/fa6';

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
  const Icon = iconMap[name] || Fa.FaCube;
  return <Icon className={className} />;
}
