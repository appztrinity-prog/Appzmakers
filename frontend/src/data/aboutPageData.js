/**
 * About page content — static defaults + CMS-ready shapes.
 * Dynamic collections resolve via homeApi.getAbout() / mockDb.
 */

import { DEFAULT_HERO } from '../utils/defaultImages';

export const aboutHero = {
  badge: 'ABOUT APPZ MAKERS',
  title: 'About AppZ Makers',
  subtitle:
    'Delivering innovative software solutions that help businesses grow through technology, automation and digital transformation.',
  image: DEFAULT_HERO,
  floatingStats: [
    { value: '80+', label: 'Projects' },
    { value: '98%', label: 'Client Satisfaction' },
    { value: '14+', label: 'Years Experience' },
  ],
};

export const aboutNavTabs = [
  { id: 'overview', label: 'Overview', href: '/about/overview', icon: 'FaCompass' },
  { id: 'corporate-info', label: 'Corporate Info', href: '/about/company-info', icon: 'FaBuilding' },
  { id: 'company-leadership', label: 'Leadership team', href: '/about/company-leadership', icon: 'FaUserTie' },
  { id: 'leadership', label: 'Our mentors', href: '/about/leadership-team', icon: 'FaGraduationCap' },
  { id: 'appz-family', label: 'AppZ Family', href: '/about/appz-family', icon: 'FaPeopleGroup' },
  { id: 'director', label: 'Founder', href: '/about/founder', icon: 'FaUserCheck' },
  { id: 'awards', label: 'Awards and Participants', href: '/about/awards', icon: 'FaTrophy' },
  { id: 'partners', label: 'Our Partners', href: '/about/partners', icon: 'FaHandshake' },
];

export const aboutCoreValues = [
  {
    title: 'Innovation',
    desc: 'We embrace new ideas and emerging technologies to build smarter, faster, and future-ready solutions.',
    icon: 'FaLightbulb',
    color: 'text-blue-600',
    bg: 'bg-blue-50'
  },
  {
    title: 'Integrity',
    desc: 'We operate with honesty, transparency, and ethical responsibility in everything we do.',
    icon: 'FaShieldHalved',
    color: 'text-green-600',
    bg: 'bg-green-50'
  },
  {
    title: 'Excellence',
    desc: 'We are committed to delivering the highest quality through continuous improvement and attention to detail.',
    icon: 'FaStar',
    color: 'text-purple-600',
    bg: 'bg-purple-50'
  },
  {
    title: 'Collaboration',
    desc: 'We believe in the power of teamwork and partnerships to achieve greater results together.',
    icon: 'FaUserGroup',
    color: 'text-orange-500',
    bg: 'bg-orange-50'
  },
  {
    title: 'Customer Success',
    desc: "Our clients' success is our success. We build solutions that create real impact and long-term value.",
    icon: 'FaRocket',
    color: 'text-blue-500',
    bg: 'bg-blue-50'
  },
  {
    title: 'Continuous Improvement',
    desc: 'We learn, adapt, and evolve constantly to stay ahead and deliver lasting value to our clients.',
    icon: 'FaArrowTrendUp',
    color: 'text-green-500',
    bg: 'bg-green-50'
  },
];

export const aboutStatsDefault = [
  { value: 80, suffix: '+', label: 'Projects Delivered', icon: 'FaProjectDiagram' },
  { value: 98, suffix: '%', label: 'Client Satisfaction', icon: 'FaFaceSmile' },
  { value: 14, suffix: '+', label: 'Years Experience', icon: 'FaClock' },
  { value: 12, suffix: '+', label: 'Countries Served', icon: 'FaGlobe' },
  { value: 50, suffix: '+', label: 'Enterprise Clients', icon: 'FaBuilding' },
];

export const aboutJourneyDefault = [
  { year: '2010', title: 'Founded', description: 'AppZ Makers started with a vision to bridge technology and business growth.' },
  { year: '2014', title: 'First Product', description: 'Launched our first enterprise-ready product suite for modern teams.' },
  { year: '2018', title: 'International Expansion', description: 'Expanded delivery across regions and multi-market clients.' },
  { year: '2021', title: '100 Projects', description: 'Crossed 100 successful digital transformation engagements.' },
  { year: '2024', title: '250 Projects', description: 'Scaled to 250+ projects with global enterprise partnerships.' },
  { year: '2026', title: 'Future Vision', description: 'Investing deeper in AI, cloud platforms, and product innovation.' },
];

export const aboutGlobalPresence = {
  countries: 20,
  clients: 250,
  projects: 450,
  branches: 3,
  highlights: [
    { label: 'North America', desc: 'Product & cloud delivery hubs' },
    { label: 'Europe', desc: 'Enterprise consulting partnerships' },
    { label: 'Asia Pacific', desc: 'Engineering and support centers' },
  ],
};

export const aboutTechStack = [
  { name: 'React', color: '#61DAFB', icon: 'SiReact' },
  { name: 'Next.js', color: '#0c2e8a', icon: 'SiNextdotjs' },
  { name: 'Node.js', color: '#339933', icon: 'SiNodedotjs' },
  { name: 'Express', color: '#000000', icon: 'SiExpress' },
  { name: 'Laravel', color: '#FF2D20', icon: 'SiLaravel' },
  { name: 'PHP', color: '#777BB4', icon: 'SiPhp' },
  { name: 'Python', color: '#3776AB', icon: 'SiPython' },
  { name: 'Java', color: '#ED8B00', icon: 'FaJava' },
  { name: 'MongoDB', color: '#47A248', icon: 'SiMongodb' },
  { name: 'MySQL', color: '#4479A1', icon: 'SiMysql' },
  { name: 'PostgreSQL', color: '#4169E1', icon: 'SiPostgresql' },
  { name: 'AWS', color: '#FF9900', icon: 'FaAws' },
  { name: 'Azure', color: '#0078D4', icon: 'TbBrandAzure' },
  { name: 'Docker', color: '#2496ED', icon: 'SiDocker' },
  { name: 'Flutter', color: '#02569B', icon: 'SiFlutter' },
  { name: 'React Native', color: '#61DAFB', icon: 'SiReact' },
  { name: 'Git', color: '#F05032', icon: 'SiGit' },
  { name: 'GitHub', color: '#181717', icon: 'SiGithub' },
];
