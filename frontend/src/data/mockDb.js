/**
 * Mock database seed data.
 *
 * This file is the single source of truth for the frontend while there is no
 * backend. Every collection mirrors the shape a REST API would return so that
 * swapping `src/api/services.js` to real HTTP calls later requires no changes
 * in components.
 */

const img = (w, h, text, bg = '1E40AF') =>
  `https://placehold.co/${w}x${h}/${bg}/white?text=${encodeURIComponent(text)}`;

export const seed = {
  settings: {
    company_name: 'AppZ Makers',
    company_tagline: 'Innovating Digital Excellence',
    company_short_description: 'Trusted software partner for digital growth.',
    company_description:
      'AppZ Makers is a trusted software development company specializing in Web Applications, Mobile Applications, AI Solutions, Cloud Technologies, UI/UX Design, Digital Marketing, and Enterprise Software Development.\n\nFor more than 12 years, we have helped startups, SMEs, and enterprises transform their ideas into scalable digital products. Our experienced team of developers, designers, and technology consultants is committed to delivering innovative, secure, and high-performance solutions that drive business growth.',
    company_logo: '',
    favicon: '',
    home_banner: img(1200, 600, 'AppZ Makers'),
    primary_color: '#0c2e8a',
    accent_color: '#10B981',
    font_family: 'Inter',
    phone: '+1 (555) 123-4567',
    email: 'info@appzmakers.com',
    whatsapp: '+15551234567',
    address: '123 Tech Park, Silicon Valley, CA 94025',
    map_embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3168.0!2d-122.08!3d37.42!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1',
    google_analytics: '',
    linkedin: 'https://linkedin.com/company/appzmakers',
    facebook: 'https://facebook.com/appzmakers',
    instagram: 'https://instagram.com/appzmakers',
    youtube: '',
    tiktok: '',
    twitter: 'https://twitter.com/appzmakers',
    case_studies_projects: '250+',
    case_studies_satisfaction: '98%',
    case_studies_experience: '12+ Years',
    case_studies_industries: '20+',
  },

  seo: [
    { id: 1, page_slug: 'home', meta_title: 'AppZ Makers - Enterprise IT Solutions', meta_description: 'Enterprise IT solutions and digital transformation services.', meta_keywords: 'software, IT, cloud, AI', og_image: '' },
    { id: 2, page_slug: 'about', meta_title: 'About AppZ Makers', meta_description: 'Learn about our story, mission and team.', meta_keywords: 'about, company', og_image: '' },
    { id: 3, page_slug: 'services', meta_title: 'Our Services - AppZ Makers', meta_description: 'Comprehensive IT services.', meta_keywords: 'services', og_image: '' },
  ],

  hero: [
    {
      id: 1,
      heading: 'Transform Your Business with Cutting-Edge Technology',
      sub_heading: 'Welcome to AppZ Makers',
      description: 'We deliver enterprise-grade software solutions that drive innovation, accelerate growth, and create lasting digital transformation for businesses worldwide.',
      background_image: '',
      hero_image: img(600, 600, 'AppZ Makers'),
      button1_text: 'Get Started',
      button1_link: '/contact',
      button2_text: 'Our Services',
      button2_link: '/services',
      is_active: 1,
    },
  ],

  hero_badges: [
    { id: 1, badge_type: 'experience', label: 'Years Experience', value: '15+', icon: 'FaAward', display_order: 1 },
    { id: 2, badge_type: 'clients', label: 'Happy Clients', value: '500+', icon: 'FaUsers', display_order: 2 },
    { id: 3, badge_type: 'projects', label: 'Projects Done', value: '1200+', icon: 'FaProjectDiagram', display_order: 3 },
    { id: 4, badge_type: 'satisfaction', label: 'Satisfaction', value: '99%', icon: 'FaStar', display_order: 4 },
  ],

  trusted_companies: [
    { id: 1, name: 'Google', logo: img(120, 40, 'Google', '4285F4'), website_url: '#', display_order: 1, status: 'active' },
    { id: 2, name: 'AWS', logo: img(120, 40, 'AWS', 'FF9900'), website_url: '#', display_order: 2, status: 'active' },
    { id: 3, name: 'Microsoft', logo: img(120, 40, 'Microsoft', '00A4EF'), website_url: '#', display_order: 3, status: 'active' },
    { id: 4, name: 'Oracle', logo: img(120, 40, 'Oracle', 'F80000'), website_url: '#', display_order: 4, status: 'active' },
    { id: 5, name: 'Meta', logo: img(120, 40, 'Meta', '0668E1'), website_url: '#', display_order: 5, status: 'active' },
    { id: 6, name: 'IBM', logo: img(120, 40, 'IBM', '1F70C1'), website_url: '#', display_order: 6, status: 'active' },
  ],

  services: [
    { id: 1, title: 'Web Application Development', slug: 'web-application-development', short_description: 'Custom web applications built with modern frameworks.', description: 'We build scalable, secure, and high-performance web applications using modern frontend, backend, and cloud-native architectures tailored to your business goals.', icon: 'FaCode', image: img(600, 400, 'Web App'), is_featured: 1, status: 'active', display_order: 1 },
    { id: 2, title: 'Mobile Application Development', slug: 'mobile-application-development', short_description: 'Native and cross-platform mobile solutions.', description: 'From iOS and Android apps to cross-platform solutions, we craft smooth, reliable mobile experiences your users love.', icon: 'FaMobileAlt', image: img(600, 400, 'Mobile App'), is_featured: 1, status: 'active', display_order: 2 },
    { id: 3, title: 'UI/UX Design', slug: 'ui-ux-design', short_description: 'Beautiful, user-centered design experiences.', description: 'Our design team creates intuitive, accessible, and premium digital experiences backed by user research and strong product thinking.', icon: 'FaPaintBrush', image: img(600, 400, 'UI/UX'), is_featured: 1, status: 'active', display_order: 3 },
    { id: 4, title: 'Data Analytics', slug: 'data-analytics', short_description: 'Dashboards and insights for smarter decisions.', description: 'We transform complex business data into clear dashboards, reports, and analytics systems that help teams make better decisions faster.', icon: 'FaChartLine', image: img(600, 400, 'Analytics'), is_featured: 1, status: 'active', display_order: 4 },
    { id: 5, title: 'Digital Marketing', slug: 'digital-marketing', short_description: 'Growth-focused digital campaigns.', description: 'We plan and execute data-backed digital marketing strategies that improve visibility, lead generation, and customer engagement.', icon: 'FaRocket', image: img(600, 400, 'Marketing'), is_featured: 1, status: 'active', display_order: 5 },
    { id: 6, title: 'Cloud Solutions', slug: 'cloud-solutions', short_description: 'Scalable cloud infrastructure and migration.', description: 'Migrate, optimize, and manage your infrastructure on modern cloud platforms with secure and scalable architecture.', icon: 'FaCloud', image: img(600, 400, 'Cloud'), is_featured: 1, status: 'active', display_order: 6 },
    { id: 7, title: 'Software Maintenance', slug: 'software-maintenance', short_description: 'Reliable support, updates, and optimization.', description: 'We keep your software secure, stable, and performant with ongoing maintenance, bug fixes, improvements, and technical support.', icon: 'FaCog', image: img(600, 400, 'Maintenance'), is_featured: 1, status: 'active', display_order: 7 },
    { id: 8, title: 'AI Solutions', slug: 'ai-solutions', short_description: 'Intelligent automation and AI-powered systems.', description: 'Unlock the power of artificial intelligence with automation, intelligent workflows, predictive insights, and custom AI-driven solutions.', icon: 'FaBrain', image: img(600, 400, 'AI'), is_featured: 1, status: 'active', display_order: 8 },
  ],

  service_features: [
    { id: 1, service_id: 1, title: 'Responsive Design', description: 'Pixel-perfect on every device.', icon: 'FaCheck', display_order: 1 },
    { id: 2, service_id: 1, title: 'SEO Optimized', description: 'Built for search visibility.', icon: 'FaCheck', display_order: 2 },
    { id: 3, service_id: 1, title: 'Fast Performance', description: 'Optimized load times and Core Web Vitals.', icon: 'FaCheck', display_order: 3 },
    { id: 4, service_id: 2, title: 'Cross Platform', description: 'One codebase, all platforms.', icon: 'FaCheck', display_order: 1 },
  ],

  service_technologies: [
    { id: 1, service_id: 1, name: 'React', icon: '', display_order: 1 },
    { id: 2, service_id: 1, name: 'Node.js', icon: '', display_order: 2 },
    { id: 3, service_id: 1, name: 'TypeScript', icon: '', display_order: 3 },
    { id: 4, service_id: 1, name: 'Next.js', icon: '', display_order: 4 },
    { id: 5, service_id: 2, name: 'Flutter', icon: '', display_order: 1 },
    { id: 6, service_id: 2, name: 'React Native', icon: '', display_order: 2 },
  ],

  service_faqs: [
    { id: 1, service_id: 1, question: 'How long does a web project take?', answer: 'Typically 4-12 weeks depending on scope.', display_order: 1 },
    { id: 2, service_id: 1, question: 'Do you provide maintenance?', answer: 'Yes, we offer ongoing maintenance and support packages.', display_order: 2 },
  ],

  statistics: [
    { id: 1, stat_key: 'happy_clients', label: 'Happy Clients', value: 500, suffix: '+', icon: 'FaUsers', display_order: 1 },
    { id: 2, stat_key: 'projects', label: 'Projects Completed', value: 1200, suffix: '+', icon: 'FaProjectDiagram', display_order: 2 },
    { id: 3, stat_key: 'awards', label: 'Awards Won', value: 45, suffix: '+', icon: 'FaTrophy', display_order: 3 },
    { id: 4, stat_key: 'countries', label: 'Countries Served', value: 30, suffix: '+', icon: 'FaGlobe', display_order: 4 },
    { id: 5, stat_key: 'experience', label: 'Years Experience', value: 15, suffix: '+', icon: 'FaAward', display_order: 5 },
    { id: 6, stat_key: 'support', label: 'Support Available', value: 24, suffix: '/7', icon: 'FaHeadset', display_order: 6 },
  ],

  portfolio_categories: [],

  portfolio: [],

  portfolio_gallery: [],

  products: [
    { id: 1, name: 'AppZ CRM', slug: 'appz-crm', short_description: 'All-in-one customer relationship management.', description: 'AppZ CRM helps your sales team close more deals with pipeline management, automation and analytics.', logo: img(120, 60, 'AppZ CRM'), demo_link: '#', is_featured: 1, status: 'active', display_order: 1 },
    { id: 2, name: 'AppZ HR', slug: 'appz-hr', short_description: 'Modern HR & payroll management.', description: 'Manage employees, payroll, attendance and performance in one intuitive platform.', logo: img(120, 60, 'AppZ HR', '10B981'), demo_link: '#', is_featured: 1, status: 'active', display_order: 2 },
    { id: 3, name: 'AppZ Analytics', slug: 'appz-analytics', short_description: 'Real-time business intelligence.', description: 'Turn your data into actionable insights with beautiful dashboards and reports.', logo: img(120, 60, 'AppZ BI', '6366F1'), demo_link: '#', is_featured: 1, status: 'active', display_order: 3 },
  ],

  product_features: [
    { id: 1, product_id: 1, title: 'Pipeline Management', description: 'Visualize and manage your sales pipeline.', icon: 'FaCheck', display_order: 1 },
    { id: 2, product_id: 1, title: 'Automation', description: 'Automate repetitive sales tasks.', icon: 'FaCheck', display_order: 2 },
    { id: 3, product_id: 1, title: 'Reporting', description: 'Real-time sales reports.', icon: 'FaCheck', display_order: 3 },
  ],

  product_screenshots: [
    { id: 1, product_id: 1, image_url: img(800, 500, 'CRM Dashboard'), caption: 'Dashboard', display_order: 1 },
    { id: 2, product_id: 1, image_url: img(800, 500, 'CRM Pipeline', '10B981'), caption: 'Pipeline', display_order: 2 },
  ],

  why_choose: [
    { id: 1, heading: 'Why Choose AppZ Makers?', description: 'We combine technical expertise with business acumen to deliver solutions that exceed expectations. Our team is committed to your success.', image: img(600, 500, 'Why Us', '10B981'), is_active: 1 },
  ],

  why_choose_features: [
    { id: 1, title: 'Expert Team', description: 'Seasoned developers and designers with 15+ years of combined experience.', icon: 'FaUsers', display_order: 1 },
    { id: 2, title: 'Agile Methodology', description: 'Flexible, iterative development for faster time-to-market.', icon: 'FaRocket', display_order: 2 },
    { id: 3, title: '24/7 Support', description: 'Round-the-clock technical support and maintenance.', icon: 'FaHeadset', display_order: 3 },
    { id: 4, title: 'Cost Effective', description: 'Competitive pricing without compromising on quality.', icon: 'FaChartLine', display_order: 4 },
  ],

  case_studies: [],

  case_study_gallery: [],

  team: [
    { id: 1, name: 'Alexandra Morgan', slug: 'alexandra-morgan', position: 'Founder & CEO', department: 'Executive', photo: img(300, 300, 'AM'), description: 'Visionary leader with 20+ years in software and digital transformation.', email: 'alex@appzmakers.com', linkedin: '#', twitter: '#', is_featured: 1, display_order: 1, status: 'active' },
    { id: 2, name: 'David Kim', slug: 'david-kim', position: 'CTO', department: 'Engineering', photo: img(300, 300, 'DK', '10B981'), description: 'Technology strategist specializing in scalable cloud architecture.', email: 'david@appzmakers.com', linkedin: '#', twitter: '#', is_featured: 1, display_order: 2, status: 'active' },
    { id: 3, name: 'Priya Sharma', slug: 'priya-sharma', position: 'Head of Design', department: 'Design', photo: img(300, 300, 'PS', '6366F1'), description: 'Award-winning designer focused on user-centered experiences.', email: 'priya@appzmakers.com', linkedin: '#', twitter: '#', is_featured: 1, display_order: 3, status: 'active' },
    { id: 4, name: 'Marcus Johnson', slug: 'marcus-johnson', position: 'Lead Engineer', department: 'Engineering', photo: img(300, 300, 'MJ', 'F59E0B'), description: 'Full-stack engineer passionate about clean architecture.', email: 'marcus@appzmakers.com', linkedin: '#', twitter: '#', is_featured: 1, display_order: 4, status: 'active' },
  ],

  founder: [
    { id: 1, name: 'Alexandra Morgan', title: 'Founder & CEO', photo: img(400, 400, 'Alexandra'), biography: 'Alexandra Morgan is a visionary technology leader with over 20 years of experience in software development and digital transformation. She founded AppZ Makers in 2010 with a mission to bridge technology and business success.', journey: 'From a small startup in 2010 to a global enterprise serving 500+ clients, Alexandra has led AppZ Makers through remarkable growth and innovation, always keeping the focus on people and impact.', linkedin: '#', twitter: '#', facebook: '#', instagram: '#' },
  ],

  founder_timeline: [
    { id: 1, year: '2010', title: 'Founded AppZ Makers', description: 'Started with a team of 3 in a small office.', display_order: 1 },
    { id: 2, year: '2014', title: 'First Enterprise Client', description: 'Signed our first Fortune 500 client.', display_order: 2 },
    { id: 3, year: '2018', title: 'Global Expansion', description: 'Opened offices in 3 new countries.', display_order: 3 },
    { id: 4, year: '2023', title: '500+ Clients', description: 'Crossed the milestone of 500 happy clients.', display_order: 4 },
  ],

  founder_achievements: [
    { id: 1, title: 'Tech Leader of the Year', description: 'Awarded by TechWorld 2022.', icon: 'FaTrophy', display_order: 1 },
    { id: 2, title: '40 Under 40', description: 'Recognized among top young entrepreneurs.', icon: 'FaAward', display_order: 2 },
  ],

  events: [
    { id: 1, title: 'AppZ Tech Summit 2026', slug: 'tech-summit-2026', description: 'Join industry leaders for a day of insights on the future of enterprise technology.', banner: img(1200, 400, 'Tech Summit 2026'), venue: 'San Francisco Convention Center', event_date: '2026-09-15', event_time: '09:00:00', register_button_text: 'Register Now', status: 'upcoming', is_featured: 1 },
    { id: 2, title: 'Cloud & AI Workshop', slug: 'cloud-ai-workshop', description: 'Hands-on workshop covering cloud-native AI deployment.', banner: img(1200, 400, 'Cloud AI Workshop', '10B981'), venue: 'Online (Zoom)', event_date: '2026-08-05', event_time: '14:00:00', register_button_text: 'Reserve Seat', status: 'upcoming', is_featured: 0 },
    { id: 3, title: 'DevOps Meetup 2025', slug: 'devops-meetup-2025', description: 'A community meetup on modern DevOps practices.', banner: img(1200, 400, 'DevOps Meetup', '6366F1'), venue: 'New York Tech Hub', event_date: '2025-11-20', event_time: '18:00:00', register_button_text: 'Register', status: 'past', is_featured: 0 },
  ],

  testimonials: [
    { id: 1, name: 'Dr. Nimal Perera', company: 'MediCare Plus', position: 'CEO', photo: img(100, 100, 'NP', '1D4ED8'), rating: 5, review: 'AppZ Makers delivered beyond our expectations. The system they built has improved our operations significantly.', is_featured: 1, status: 'active', display_order: 1 },
    { id: 2, name: 'Sarah Johnson', company: 'EduSmart', position: 'Director', photo: img(100, 100, 'SJ', 'F59E0B'), rating: 5, review: 'Their team is professional, responsive, and truly understands our requirements. Highly recommended!', is_featured: 1, status: 'active', display_order: 2 },
    { id: 3, name: 'Michael Brown', company: 'PaySwift', position: 'CTO', photo: img(100, 100, 'MB', '22C55E'), rating: 5, review: 'Outstanding work! The performance and security of their solution are top-notch.', is_featured: 1, status: 'active', display_order: 3 },
  ],

  faqs: [
    { id: 1, question: 'What services does AppZ Makers offer?', answer: 'We offer Web Application Development, Mobile Application Development, UI/UX Design, Data Analytics, Digital Marketing, Cloud Solutions, Software Maintenance, and AI Solutions.', category: 'general', display_order: 1, status: 'active' },
    { id: 2, question: 'How long does a typical project take?', answer: 'A simple website takes 4-6 weeks, while enterprise applications may take 3-6 months.', category: 'general', display_order: 2, status: 'active' },
    { id: 3, question: 'Do you provide ongoing support?', answer: 'Yes, we offer 24/7 support and maintenance packages.', category: 'support', display_order: 3, status: 'active' },
    { id: 4, question: 'What is your development process?', answer: 'We follow Agile methodology with regular sprints, demos, and client feedback.', category: 'general', display_order: 4, status: 'active' },
  ],

  jobs: [
    { id: 1, title: 'Senior React Developer', slug: 'senior-react-developer', location: 'Remote', experience: '4+ years', employment_type: 'full-time', salary: '$90k - $130k', description: 'We are looking for an experienced React developer to join our frontend team.', requirements: 'Strong React, TypeScript, and testing experience.', responsibilities: 'Build and maintain scalable frontend applications.', apply_button_text: 'Apply Now', status: 'active' },
    { id: 2, title: 'DevOps Engineer', slug: 'devops-engineer', location: 'San Francisco, CA', experience: '3+ years', employment_type: 'full-time', salary: '$100k - $140k', description: 'Join our infrastructure team to build robust CI/CD pipelines.', requirements: 'AWS, Kubernetes, Terraform experience.', responsibilities: 'Manage cloud infrastructure and deployments.', apply_button_text: 'Apply Now', status: 'active' },
    { id: 3, title: 'UI/UX Designer', slug: 'ui-ux-designer', location: 'Remote', experience: '2+ years', employment_type: 'full-time', salary: '$70k - $100k', description: 'Design beautiful and intuitive digital experiences.', requirements: 'Figma, design systems, user research.', responsibilities: 'Create wireframes, prototypes and design systems.', apply_button_text: 'Apply Now', status: 'active' },
  ],

  blog_categories: [
    { id: 1, name: 'Technology', slug: 'technology', description: 'Latest in tech.' },
    { id: 2, name: 'Design', slug: 'design', description: 'Design insights.' },
    { id: 3, name: 'Business', slug: 'business', description: 'Business strategy.' },
  ],

  blogs: [
    { id: 1, category_id: 1, title: 'The Future of Enterprise AI', slug: 'future-of-enterprise-ai', description: 'How AI is reshaping enterprise software in 2026.', content: 'Artificial intelligence is no longer a buzzword. In this article we explore how enterprises are adopting AI to drive real business value...\n\nFrom predictive analytics to intelligent automation, the possibilities are endless.', thumbnail: img(600, 400, 'AI Blog'), author_id: 1, read_time: 6, is_featured: 1, status: 'published', published_at: '2026-06-01' },
    { id: 2, category_id: 2, title: 'Design Systems That Scale', slug: 'design-systems-that-scale', description: 'Building design systems for large organizations.', content: 'A good design system is the backbone of consistent product experiences...\n\nWe cover tokens, components, and governance.', thumbnail: img(600, 400, 'Design Blog', '10B981'), author_id: 3, read_time: 5, is_featured: 1, status: 'published', published_at: '2026-05-20' },
    { id: 3, category_id: 1, title: 'Cloud Cost Optimization Tips', slug: 'cloud-cost-optimization', description: '10 ways to reduce your cloud bill.', content: 'Cloud costs can spiral out of control without proper governance...\n\nHere are our top 10 tips.', thumbnail: img(600, 400, 'Cloud Blog', '6366F1'), author_id: 2, read_time: 4, is_featured: 1, status: 'published', published_at: '2026-05-10' },
    { id: 4, category_id: 3, title: 'Digital Transformation Roadmap', slug: 'digital-transformation-roadmap', description: 'A practical guide to transforming your business.', content: 'Digital transformation is a journey, not a destination...\n\nStart with a clear strategy.', thumbnail: img(600, 400, 'Business Blog', 'F59E0B'), author_id: 1, read_time: 7, is_featured: 0, status: 'published', published_at: '2026-04-28' },
  ],

  branches: [
    { id: 1, name: 'Headquarters', country: 'USA', city: 'Silicon Valley', address: '123 Tech Park, Silicon Valley, CA 94025', phone: '+1 (555) 123-4567', email: 'hq@appzmakers.com', whatsapp: '15551234567', map_embed_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3168.0!2d-122.08!3d37.42!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1', is_primary: 1, display_order: 1, status: 'active' },
    { id: 2, name: 'New York Office', country: 'USA', city: 'New York', address: '456 Madison Ave, New York, NY 10022', phone: '+1 (555) 987-6543', email: 'ny@appzmakers.com', whatsapp: '15559876543', map_embed_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.1!2d-73.98!3d40.75!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1', is_primary: 0, display_order: 2, status: 'active' },
  ],

  board_of_directors: [
    {
      id: 1,
      name: 'Robert Fox',
      designation: 'Director',
      tagline: 'Building future-ready digital enterprises',
      image: img(400, 400, 'RF'),
      banner_image: img(1600, 600, 'Director Banner', '0C2E8A'),
      description: 'Experienced leader in the tech industry.',
      biography:
        'A visionary technology leader with a proven record of scaling software products, mentoring high-performing teams, and partnering with global enterprises.',
      quote: 'Great software is built by people who care about outcomes, not just output.',
      email: 'director@appzmakers.com',
      phone: '+1 (555) 123-4567',
      location: 'Silicon Valley, CA',
      website: 'https://appzmakers.com',
      linkedin: 'https://linkedin.com',
      twitter: '',
      facebook: '',
      instagram: '',
      youtube: '',
      experience_years: 18,
      education: [
        { degree: 'MBA, Strategy & Leadership', institution: 'Stanford GSB', year: '2012', description: '' },
        { degree: 'BSc Computer Science', institution: 'UC Berkeley', year: '2006', description: '' },
      ],
      experience: [
        { title: 'Director', company: 'AppZ Makers', period: '2018 — Present', description: 'Leads company strategy and enterprise delivery.' },
      ],
      achievements: [
        { title: '250+ enterprise projects delivered', year: '2024', description: '' },
      ],
      specialties: ['Digital Transformation', 'Product Strategy', 'Team Leadership'],
      display_order: 1,
      status: 'active',
    },
  ],

  footer: {
    logo: '',
    description: 'AppZ Makers is a leading IT solutions company delivering innovative software products and services to businesses worldwide.',
    copyright_text: '© 2026 AppZ Makers. All rights reserved.',
    working_hours: 'Mon - Fri: 9:00 AM - 6:00 PM',
    privacy_policy: 'Your privacy is important to us.',
    terms_conditions: 'Please read our terms carefully.',
  },

  footer_links: [
    { id: 1, link_group: 'quick_links', title: 'About Us', url: '/about', display_order: 1, status: 'active' },
    { id: 2, link_group: 'quick_links', title: 'Contact', url: '/contact', display_order: 2, status: 'active' },
    { id: 3, link_group: 'quick_links', title: 'Careers', url: '/careers', display_order: 3, status: 'active' },
    { id: 4, link_group: 'services', title: 'Web Application Development', url: '/services/web-application-development', display_order: 1, status: 'active' },
    { id: 5, link_group: 'services', title: 'Mobile Application Development', url: '/services/mobile-application-development', display_order: 2, status: 'active' },
    { id: 6, link_group: 'services', title: 'UI/UX Design', url: '/services/ui-ux-design', display_order: 3, status: 'active' },
    { id: 9, link_group: 'services', title: 'Data Analytics', url: '/services/data-analytics', display_order: 4, status: 'active' },
    { id: 10, link_group: 'services', title: 'Digital Marketing', url: '/services/digital-marketing', display_order: 5, status: 'active' },
    { id: 11, link_group: 'services', title: 'Cloud Solutions', url: '/services/cloud-solutions', display_order: 6, status: 'active' },
    { id: 12, link_group: 'services', title: 'Software Maintenance', url: '/services/software-maintenance', display_order: 7, status: 'active' },
    { id: 13, link_group: 'services', title: 'AI Solutions', url: '/services/ai-solutions', display_order: 8, status: 'active' },
    { id: 7, link_group: 'products', title: 'AppZ CRM', url: '/products/appz-crm', display_order: 1, status: 'active' },
    { id: 8, link_group: 'products', title: 'AppZ HR', url: '/products/appz-hr', display_order: 2, status: 'active' },
  ],

  about_content: [
    { id: 1, section_key: 'company_story', title: 'Our Story', content: 'Founded in 2010, AppZ Makers began with a vision to bridge the gap between innovative technology and business success. Over the years, we have grown into a trusted partner for enterprises worldwide.', image: img(600, 450, 'Our Story') },
    { id: 2, section_key: 'mission', title: 'Our Mission', content: 'To empower businesses with cutting-edge technology solutions that drive growth, efficiency, and competitive advantage in the digital age.', image: '' },
    { id: 3, section_key: 'vision', title: 'Our Vision', content: 'To be the global leader in digital transformation, recognized for innovation, quality, and client success.', image: '' },
  ],

  about_values: [
    { id: 1, title: 'Innovation', description: 'We embrace new ideas and technologies.', icon: 'FaRocket', display_order: 1 },
    { id: 2, title: 'Integrity', description: 'We do the right thing, always.', icon: 'FaShieldAlt', display_order: 2 },
    { id: 3, title: 'Excellence', description: 'We strive for the highest quality.', icon: 'FaStar', display_order: 3 },
    { id: 4, title: 'Collaboration', description: 'We win together as a team.', icon: 'FaUsers', display_order: 4 },
  ],

  about_timeline: [
    { id: 1, year: '2010', title: 'Founded', description: 'AppZ Makers started with a vision to bridge technology and business growth.', display_order: 1 },
    { id: 2, year: '2014', title: 'First Product', description: 'Launched our first enterprise-ready product suite for modern teams.', display_order: 2 },
    { id: 3, year: '2018', title: 'International Expansion', description: 'Expanded delivery across regions and multi-market clients.', display_order: 3 },
    { id: 4, year: '2021', title: '100 Projects', description: 'Crossed 100 successful digital transformation engagements.', display_order: 4 },
    { id: 5, year: '2024', title: '250 Projects', description: 'Scaled to 250+ projects with global enterprise partnerships.', display_order: 5 },
    { id: 6, year: '2026', title: 'Future Vision', description: 'Investing deeper in AI, cloud platforms, and product innovation.', display_order: 6 },
  ],

  about_achievements: [
    { id: 1, title: 'Projects Delivered', description: 'Successful deliveries', value: '80+', numeric_value: 80, suffix: '+', icon: 'FaProjectDiagram', display_order: 1, status: 'active' },
    { id: 2, title: 'Client Satisfaction', description: 'Trusted outcomes', value: '98%', numeric_value: 98, suffix: '%', icon: 'FaFaceSmile', display_order: 2, status: 'active' },
    { id: 3, title: 'Years Experience', description: 'Industry experience', value: '14+', numeric_value: 14, suffix: '+', icon: 'FaClock', display_order: 3, status: 'active' },
    { id: 4, title: 'Countries Served', description: 'Global presence', value: '12+', numeric_value: 12, suffix: '+', icon: 'FaGlobe', display_order: 4, status: 'active' },
    { id: 5, title: 'Enterprise Clients', description: 'Long-term clients', value: '50+', numeric_value: 50, suffix: '+', icon: 'FaBuilding', display_order: 5, status: 'active' },
  ],

  about_awards: [
    { id: 1, type: 'award', title: 'Best Digital Transformation Partner', organization: 'TechWorld Awards', year: '2025', image: img(200, 200, 'Award1', '1D4ED8'), description: 'Recognized for excellence in digital transformation.', display_order: 1, status: 'active' },
    { id: 2, type: 'award', title: 'Top SaaS Engineering Team', organization: 'Global IT Forum', year: '2024', image: img(200, 200, 'Award2', '22C55E'), description: 'Awarded for building scalable SaaS solutions.', display_order: 2, status: 'active' },
    { id: 3, type: 'participant', title: 'GITEX Global', organization: 'Dubai World Trade Centre', year: '2024', image: img(200, 200, 'Part1', '0C2E8A'), description: 'Participated as an exhibitor showcasing enterprise digital products.', display_order: 1, status: 'active' },
    { id: 4, type: 'participant', title: 'Web Summit', organization: 'Lisbon', year: '2023', image: img(200, 200, 'Part2', '34D399'), description: 'Represented AppZ Makers among global technology innovators.', display_order: 2, status: 'active' },
  ],

  about_gallery: [
    { id: 1, title: 'Modern Office', category: 'Office', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80&auto=format&fit=crop', display_order: 1, status: 'active' },
    { id: 2, title: 'Collaboration', category: 'Team', image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900&q=80&auto=format&fit=crop', display_order: 2, status: 'active' },
    { id: 3, title: 'Strategy Meeting', category: 'Meetings', image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&q=80&auto=format&fit=crop', display_order: 3, status: 'active' },
    { id: 4, title: 'Tech Meetup', category: 'Events', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=80&auto=format&fit=crop', display_order: 4, status: 'active' },
    { id: 5, title: 'Team Celebration', category: 'Celebrations', image: 'https://images.unsplash.com/photo-1511632765481-a079d68ad3c1?w=900&q=80&auto=format&fit=crop', display_order: 5, status: 'active' },
    { id: 6, title: 'Workshop Session', category: 'Events', image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=900&q=80&auto=format&fit=crop', display_order: 6, status: 'active' },
  ],

  // ---- Submission collections (start empty; admin can view/manage) ----
  consultations: [
    { id: 1, name: 'Robert Fox', email: 'robert@example.com', phone: '+1 555 111 2222', business: 'Fox Retail', preferred_date: '2026-07-10', preferred_time: '10:00:00', message: 'Interested in an e-commerce platform.', status: 'pending', created_at: '2026-07-01T10:00:00Z' },
  ],
  newsletter: [
    { id: 1, email: 'subscriber@example.com', status: 'active', created_at: '2026-06-20T08:00:00Z' },
  ],
  project_enquiries: [
    { id: 1, business_name: 'Acme Corp', contact_name: 'Jane Doe', email: 'jane@acme.com', phone: '+1 555 333 4444', project_type: 'Web App', budget: '$20k - $50k', timeline: '3 months', description: 'Need a customer portal.', attachment_url: '', status: 'pending', created_at: '2026-06-28T12:00:00Z' },
  ],
  quotation_requests: [
    { id: 1, name: 'Tom Baker', email: 'tom@startup.io', phone: '+1 555 777 8888', company: 'Startup.io', project_budget: '$50k+', timeline: '6 months', requirements: 'Full SaaS platform.', srs_file_url: '', status: 'pending', admin_notes: '', created_at: '2026-06-25T09:00:00Z' },
  ],
  job_applications: [
    { id: 1, job_id: 1, name: 'Emily Clark', email: 'emily@example.com', phone: '+1 555 222 3333', cover_letter: 'I am excited to apply.', resume_url: '', status: 'pending', created_at: '2026-06-30T14:00:00Z', job_title: 'Senior React Developer' },
  ],
  event_registrations: [],
  contact_messages: [
    { id: 1, name: 'Chris Evans', email: 'chris@example.com', phone: '+1 555 444 5555', subject: 'Partnership', message: 'We would like to explore a partnership.', status: 'unread', created_at: '2026-07-02T11:00:00Z' },
  ],

  users: [
    { id: 1, name: 'Admin', email: 'admin@appzmakers.com', role: 'admin', role_id: 1, avatar: '', status: 'active' },
    { id: 2, name: 'Content Editor', email: 'editor@appzmakers.com', role: 'editor', role_id: 2, avatar: '', status: 'active' },
  ],

  roles: [
    { id: 1, name: 'admin', permissions: ['all'] },
    { id: 2, name: 'editor', permissions: ['content'] },
  ],

  media: [
    { id: 1, folder_id: 1, file_name: 'hero.jpg', original_name: 'hero.jpg', file_url: img(400, 300, 'hero.jpg'), file_type: 'image', mime_type: 'image/jpeg', file_size: 102400, alt_text: 'Hero image' },
    { id: 2, folder_id: 1, file_name: 'team.jpg', original_name: 'team.jpg', file_url: img(400, 300, 'team.jpg', '10B981'), file_type: 'image', mime_type: 'image/jpeg', file_size: 98304, alt_text: 'Team photo' },
    { id: 3, folder_id: 2, file_name: 'brochure.pdf', original_name: 'brochure.pdf', file_url: '#', file_type: 'document', mime_type: 'application/pdf', file_size: 512000, alt_text: 'Company brochure' },
  ],

  media_folders: [
    { id: 1, name: 'Images', parent_id: null },
    { id: 2, name: 'Documents', parent_id: null },
    { id: 3, name: 'Videos', parent_id: null },
  ],
};

// Mock auth credentials for the admin login screen.
export const mockCredentials = {
  email: 'admin@appzmakers.com',
  password: 'Admin@123',
  token: 'mock-jwt-token-appzmakers',
  user: { id: 1, name: 'Admin', email: 'admin@appzmakers.com', role: 'admin', avatar: '', permissions: ['all'] },
};
