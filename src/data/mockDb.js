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
    company_logo: '',
    favicon: '',
    primary_color: '#1E40AF',
    accent_color: '#10B981',
    font_family: 'Inter',
    phone: '+1 (555) 123-4567',
    email: 'info@appzmakers.com',
    whatsapp: '+15551234567',
    address: '123 Tech Park, Silicon Valley, CA 94025',
    map_embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3168.0!2d-122.08!3d37.42!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1',
    google_analytics: '',
    facebook: 'https://facebook.com/appzmakers',
    twitter: 'https://twitter.com/appzmakers',
    linkedin: 'https://linkedin.com/company/appzmakers',
    instagram: 'https://instagram.com/appzmakers',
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

  portfolio_categories: [
    { id: 1, name: 'Web', slug: 'web', display_order: 1, status: 'active' },
    { id: 2, name: 'Mobile', slug: 'mobile', display_order: 2, status: 'active' },
    { id: 3, name: 'Cloud', slug: 'cloud', display_order: 3, status: 'active' },
  ],

  portfolio: [
    { id: 1, category_id: 1, title: 'FinTech Dashboard', slug: 'fintech-dashboard', description: 'A real-time analytics dashboard for a leading fintech company.', thumbnail: img(600, 450, 'FinTech'), technology: 'React, Node.js', client_name: 'FinCorp', project_url: '#', is_featured: 1, status: 'active', display_order: 1 },
    { id: 2, category_id: 2, title: 'HealthTrack App', slug: 'healthtrack-app', description: 'A cross-platform health tracking mobile application.', thumbnail: img(600, 450, 'HealthTrack', '10B981'), technology: 'Flutter, Firebase', client_name: 'MediCare', project_url: '#', is_featured: 1, status: 'active', display_order: 2 },
    { id: 3, category_id: 3, title: 'Cloud Migration', slug: 'cloud-migration', description: 'Enterprise migration to AWS with zero downtime.', thumbnail: img(600, 450, 'Cloud', '6366F1'), technology: 'AWS, Terraform', client_name: 'RetailPlus', project_url: '#', is_featured: 1, status: 'active', display_order: 3 },
    { id: 4, category_id: 1, title: 'E-Commerce Platform', slug: 'ecommerce-platform', description: 'A scalable multi-vendor e-commerce platform.', thumbnail: img(600, 450, 'E-Commerce', 'F59E0B'), technology: 'Next.js, Stripe', client_name: 'ShopHub', project_url: '#', is_featured: 1, status: 'active', display_order: 4 },
    { id: 5, category_id: 2, title: 'Food Delivery App', slug: 'food-delivery-app', description: 'On-demand food delivery mobile app with live tracking.', thumbnail: img(600, 450, 'Delivery', 'EF4444'), technology: 'React Native', client_name: 'QuickBite', project_url: '#', is_featured: 1, status: 'active', display_order: 5 },
    { id: 6, category_id: 1, title: 'SaaS CRM', slug: 'saas-crm', description: 'A complete CRM SaaS product for sales teams.', thumbnail: img(600, 450, 'CRM', '8B5CF6'), technology: 'React, Django', client_name: 'SalesForce Pro', project_url: '#', is_featured: 1, status: 'active', display_order: 6 },
  ],

  portfolio_gallery: [
    { id: 1, portfolio_id: 1, image_url: img(800, 500, 'Screen 1'), caption: 'Overview', display_order: 1 },
    { id: 2, portfolio_id: 1, image_url: img(800, 500, 'Screen 2', '10B981'), caption: 'Analytics', display_order: 2 },
  ],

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

  case_studies: [
    {
      id: 1,
      title: 'SmartCare Hospital Management System',
      slug: 'smartcare-hospital-management',
      project_name: 'SmartCare',
      technology: 'React, Node.js, Express.js, MySQL, TailwindCSS',
      industry: 'Healthcare',
      service: 'Web Application Development',
      country: 'Sri Lanka',
      duration: '6 Months',
      completion_date: '2024-01-15',
      team_size: 8,
      challenge: 'SmartCare is an all-in-one hospital management solution designed to automate operations, improve patient experience, and enhance data-driven decision making. Prior to our intervention, patient registrations were recorded manually on paper charts, leading to queue delays averaging over 45 minutes and frequent transcription errors.',
      solution: 'We designed and deployed a responsive, high-performance web interface integrated with Express APIs, storing secure health records in MySQL. The system automated patient registration queues, integrated dynamic billing modules, and introduced real-time analytics dashboards for administrators.',
      outcome: 'Reduced average patient check-in times by 75%, completely eliminated transcription errors, and achieved 99.9% application availability.',
      thumbnail: img(600, 400, 'SmartCare Case', '1D4ED8'),
      hero_image: img(1200, 600, 'SmartCare Dashboard', '1D4ED8'),
      client_logo: img(120, 40, 'MediCare Plus Logo', '1D4ED8'),
      client_name: 'Dr. Nimal Perera',
      client_position: 'CEO',
      client_company: 'MediCare Plus',
      client_review: 'AppZ Makers delivered beyond our expectations. The system they built has improved our operations significantly.',
      project_url: 'https://smartcare-demo.appzmakers.com',
      github_url: 'https://github.com/appzmakers/smartcare',
      status: 'published',
      is_featured: 1,
      display_order: 1,
      process: '1. Discovery & Auditing, 2. Database Schema Modeling, 3. Backend API Development, 4. React UI Implementation, 5. Medical Compliance Review',
      architecture: 'Responsive React app utilizing Node.js/Express APIs, powered by a multi-node MySQL cluster. Styled with TailwindCSS and optimized for low-bandwidth environments.',
      business_metrics: '[{"value":"45%","label":"Increase in Efficiency"},{"value":"60%","label":"Reduction in Admin Time"},{"value":"99.9%","label":"System Uptime"}]',
      gallery_images: 'https://placehold.co/800x550/1D4ED8/white?text=Dashboard+Overview,https://placehold.co/800x550/22C55E/white?text=Patient+Registration,https://placehold.co/800x550/334155/white?text=Billing+Systems',
      seo_title: 'SmartCare Hospital Management System | AppZ Makers',
      meta_description: 'Case study of SmartCare Hospital Management System, streamlining patient check-ins and administrative workflows in Sri Lanka.',
      og_image: img(600, 400, 'SmartCare Case', '1D4ED8'),
      challenges_list: 'Manual processes and paper based records, Long waiting times for patients, Inefficient appointment management, Lack of real-time reporting',
      solutions_list: 'Digitized entire hospital operations, Online appointments & queue management, Real-time dashboards & analytics, Automated billing and reporting',
      key_features: 'Multi-role Dashboard, Patient Management, Appointment System, Billing & Invoicing, Inventory Management, Reports & Analytics, Real-time Notifications, Role Permissions, Secure Authentication, API Integrations',
      before_list: 'Manual Records, Long Waiting Time, Delayed Reports, High Operational Cost, Low Accuracy',
      after_list: 'Digital Records, Real-time Service, Instant Reports, Reduced Costs, High Accuracy',
      video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      seo_keywords: 'hospital management, smartcare, sri lanka, medical software'
    },
    {
      id: 2,
      title: 'FashionHub E-Commerce Platform',
      slug: 'fashionhub-ecommerce-platform',
      project_name: 'FashionHub',
      technology: 'Next.js, Node.js, MongoDB',
      industry: 'E-Commerce',
      service: 'Web Application Development',
      country: 'USA',
      duration: '4 Months',
      completion_date: '2024-11-20',
      team_size: 6,
      challenge: 'FashionHub needed a high-performance, responsive e-commerce storefront capable of serving thousands of simultaneous requests during seasonal inventory drops, along with robust dashboard analytics for stock management.',
      solution: 'We engineered a server-side rendered storefront using Next.js with localized caching, backed by a Node.js API and MongoDB database. Integrated multi-currency checkouts and built an interactive dashboard displaying user traffic.',
      outcome: 'Increased checkout conversion rates by 28% and completely resolved catalog load-time lag under high concurrency.',
      thumbnail: img(600, 400, 'FashionHub Case', '6366F1'),
      hero_image: img(1200, 600, 'FashionHub Storefront', '6366F1'),
      client_logo: img(120, 40, 'FashionHub Logo', '6366F1'),
      client_name: 'Jessica Vance',
      client_position: 'COO',
      client_company: 'FashionHub',
      client_review: 'An incredibly robust platform. Our load times dropped significantly and the inventory management system saved us dozens of hours every week.',
      project_url: 'https://fashionhub-demo.appzmakers.com',
      github_url: 'https://github.com/appzmakers/fashionhub',
      status: 'published',
      is_featured: 0,
      display_order: 2,
      process: '1. Storefront UX Wireframing, 2. Next.js SSR Integration, 3. Catalog API Optimization, 4. MongoDB Query Indexing, 5. Load Testing',
      architecture: 'Next.js SSR application deployed on Vercel, connecting to Node.js backend cluster, with MongoDB databases storing catalog and customer profiles.',
      business_metrics: '[{"value":"28%","label":"Conversion Increase"},{"value":"3.2x","label":"Page Speed Load Time"},{"value":"99.95%","label":"Storefront Uptime"}]',
      gallery_images: 'https://placehold.co/800x550/6366F1/white?text=Catalog+Page,https://placehold.co/800x550/1D4ED8/white?text=Cart+Checkout,https://placehold.co/800x550/22C55E/white?text=Admin+Analytics',
      seo_title: 'FashionHub E-Commerce Platform | AppZ Makers',
      meta_description: 'Case study of FashionHub Next.js storefront with headless CMS and MongoDB optimization in the USA.',
      og_image: img(600, 400, 'FashionHub Case', '6366F1'),
      challenges_list: 'Storefront catalog load lag under concurrency, Inefficient inventory and stock tracking, Cart abandonment from complex checkout, Scaling issues during sales peaks',
      solutions_list: 'Next.js SSR storefront with localized caching, Real-time inventory synchronization system, Simplified multi-currency one-click checkout, Advanced DB index and query optimization',
      key_features: 'Responsive Storefront, Inventory Sync, Multi-currency Checkout, Analytics Dashboard, Headless CMS integration, Instant Search, Discount Engine, Automated Invoicing, Role Access Control, Customer Profiles',
      before_list: 'Slow Page Loading, Inventory Discrepancies, Complex Checkout, System Crashes under load, Limited Analytics',
      after_list: '3.2x Load Speedup, Real-time Sync, One-click Checkout, 99.95% Server Uptime, Custom Insights'
    },
    {
      id: 3,
      title: 'PaySwift Digital Payment Solution',
      slug: 'payswift-digital-payment',
      project_name: 'PaySwift',
      technology: 'React Native, Node.js, MySQL',
      industry: 'Fintech',
      service: 'Mobile Application Development',
      country: 'UK',
      duration: '8 Months',
      completion_date: '2026-04-10',
      team_size: 10,
      challenge: 'The client required a highly secure, cross-platform mobile wallet for consumer transactions and a desktop admin panel to monitor audit logs and platform liquidity.',
      solution: 'We engineered a React Native mobile application containing bank-grade biometric authentication and local hardware encryption, backed by a microservice API cluster in Node.js connected to a transactional MySQL database.',
      outcome: 'Successfully passed rigorous security audits and delivered a 4.8 star average rating on app store launches.',
      thumbnail: img(600, 400, 'PaySwift Case', '22C55E'),
      hero_image: img(1200, 600, 'PaySwift Wallet', '22C55E'),
      client_logo: img(120, 40, 'PaySwift Logo', '22C55E'),
      client_name: 'Michael Brown',
      client_position: 'CTO',
      client_company: 'PaySwift',
      client_review: 'Outstanding work! The performance and security of their solution are top-notch.',
      project_url: 'https://payswift-demo.appzmakers.com',
      github_url: 'https://github.com/appzmakers/payswift',
      status: 'published',
      is_featured: 0,
      display_order: 3,
      process: '1. Financial Flow Auditing, 2. Biometric Security Design, 3. Mobile Wallet UI Coding, 4. Ledger Database Implementation, 5. Audits',
      architecture: 'React Native for iOS and Android, communicating via SSL-pinned APIs with Node.js microservices. Highly secured MySQL cluster handles transaction histories.',
      business_metrics: '[{"value":"4.8/5","label":"App Store Rating"},{"value":"15ms","label":"Ledger Sync Delay"},{"value":"100%","label":"Fraud Prevention Match"}]',
      gallery_images: 'https://placehold.co/800x550/22C55E/white?text=Wallet+Dashboard,https://placehold.co/800x550/1D4ED8/white?text=Send+Money+Flow,https://placehold.co/800x550/334155/white?text=Security+Logs',
      seo_title: 'PaySwift Digital Payment Solution | AppZ Makers',
      meta_description: 'Case study of PaySwift React Native digital wallet with Node.js backend and strict transaction security in the UK.',
      og_image: img(600, 400, 'PaySwift Case', '22C55E'),
      challenges_list: 'High security risk of client ledger data, Delay in cross-system synchronization, Inconsistent cross-platform mobile experience, Strict local financial auditing standards',
      solutions_list: 'Bank-grade biometric login & hardware encryption, Low-latency MySQL database structure, React Native single-codebase mobile client, Automated financial audits and logs',
      key_features: 'Biometric Login, Hardware Encryption, Low-latency Ledger, Multi-currency Wallet, QR Code Payments, Security Logs, Transaction History, Admin Control Panel, Push Notifications, API Gateways',
      before_list: 'Fraud Vulnerabilities, Sync Delays (seconds), Poor Mobile UX, Compliance Failures, Manual Audit Logs',
      after_list: 'Biometric Protection, 15ms Sync Delay, 4.8★ App Store Rating, 100% Audit Compliance, Automated Audits'
    },
    {
      id: 4,
      title: 'eLearn Learning Management System',
      slug: 'elearn-learning-management',
      project_name: 'eLearn',
      technology: 'React, Express, MongoDB',
      industry: 'Education',
      service: 'Web Application Development',
      country: 'Canada',
      duration: '5 Months',
      completion_date: '2023-08-30',
      team_size: 5,
      challenge: 'eLearn required an interactive portal allowing students to join virtual classrooms, take real-time quizzes, and access localized media resource folders with zero buffering.',
      solution: 'We built a SPA using React with optimized WebSockets for instant message and score updates, communicating with an Express middleware layer and MongoDB databases for video streaming resource allocation.',
      outcome: 'Served 25,000+ active students with a buffering rate below 1% and automated 95% of quiz grading operations.',
      thumbnail: img(600, 400, 'eLearn Case', 'F59E0B'),
      hero_image: img(1200, 600, 'eLearn LMS portal', 'F59E0B'),
      client_logo: img(120, 40, 'eLearn Logo', 'F59E0B'),
      client_name: 'Sarah Johnson',
      client_position: 'Director',
      client_company: 'EduSmart',
      client_review: 'Their team is professional, responsive, and truly understands our requirements. Highly recommended!',
      project_url: 'https://elearn-demo.appzmakers.com',
      github_url: 'https://github.com/appzmakers/elearn',
      status: 'published',
      is_featured: 0,
      display_order: 4,
      process: '1. Curriculum Structure Audit, 2. WebSockets Real-time Setup, 3. Video Assets CDN Integration, 4. SPA Layout Coding, 5. Grading Automation Code',
      architecture: 'React frontend utilising tailwind css, communicating via WebSockets and REST endpoints with an Express.js server, relying on MongoDB for flexible course catalog structures.',
      business_metrics: '[{"value":"25K+","label":"Active Students"},{"value":"95%","label":"Quiz Grade Automation"},{"value":"<1%","label":"Video Buffering Rate"}]',
      gallery_images: 'https://placehold.co/800x550/F59E0B/white?text=Virtual+Classroom,https://placehold.co/800x550/1D4ED8/white?text=Quiz+Module,https://placehold.co/800x550/22C55E/white?text=Teacher+Dashboard',
      seo_title: 'eLearn Learning Management System | AppZ Makers',
      meta_description: 'Case study of eLearn interactive learning platform utilizing WebSockets, React and MongoDB in Canada.',
      og_image: img(600, 400, 'eLearn Case', 'F59E0B'),
      challenges_list: 'Lags and buffering in video lectures, Time-consuming manual grading for teachers, Low student engagement, Buffering rate over 12% in low bandwidth',
      solutions_list: 'CDN-backed video lecture streaming, WebSocket-based live quiz response engine, Implemented interactive virtual classrooms, Frontend bandwidth footprint optimizations',
      key_features: 'Video Streaming CDN, Real-time Quizzes, WebSocket Chat, Virtual Classrooms, Teacher Dashboard, Student Profiles, Grading Automation, Resource Folders, Course Catalog, Mobile Accessibility',
      before_list: 'Buffer Lags (>12%), Manual Grading (hours), Static Portals, Low Engagement, High Server Load',
      after_list: 'Buffering < 1%, 95% Auto Graded, Real-time Websockets, 25K+ Active Students, Scalable Cloud CDN'
    },
    {
      id: 5,
      title: 'PropertyPro Real Estate Marketplace',
      slug: 'propertypro-real-estate',
      project_name: 'PropertyPro',
      technology: 'Next.js, Tailwind CSS, Prisma',
      industry: 'Real Estate',
      service: 'Web Application Development',
      country: 'Australia',
      duration: '6 Months',
      completion_date: '2023-12-15',
      team_size: 7,
      challenge: 'PropertyPro required a modern marketplace where users could search listings using geolocated map layouts, submit application documents securely, and message agents instantly.',
      solution: 'We engineered a headless Next.js web portal styled with utility Tailwind CSS styles, calling serverless functions connected via Prisma ORM to PostgreSQL databases for fast dynamic querying.',
      outcome: 'Sped up loading times for heavy search listings by 200% and increased organic page registrations by 45%.',
      thumbnail: img(600, 400, 'PropertyPro Case', '8B5CF6'),
      hero_image: img(1200, 600, 'PropertyPro Portal', '8B5CF6'),
      client_logo: img(120, 40, 'PropertyPro Logo', '8B5CF6'),
      client_name: 'Andrew Fletcher',
      client_position: 'Founder',
      client_company: 'PropertyPro',
      client_review: 'Remarkable speed and execution. Our users love the interactive filters and how responsive the search is on mobile screens.',
      project_url: 'https://propertypro-demo.appzmakers.com',
      github_url: 'https://github.com/appzmakers/propertypro',
      status: 'published',
      is_featured: 0,
      display_order: 5,
      process: '1. Map APIs Research, 2. Schema Migration with Prisma, 3. Listing Search Logic Coding, 4. Responsive Tailwind Designing, 5. Document Upload Setup',
      architecture: 'Next.js application using Server Components, Prisma Client calling PostgreSQL database, integrated with Mapbox APIs for location listing maps.',
      business_metrics: '[{"value":"200%","label":"Search Load Speedup"},{"value":"45%","label":"Registration Growth"},{"value":"12K+","label":"Active Property Listings"}]',
      gallery_images: 'https://placehold.co/800x550/8B5CF6/white?text=Map+Search,https://placehold.co/800x550/1D4ED8/white?text=Listing+Details,https://placehold.co/800x550/22C55E/white?text=Agent+Inbox',
      seo_title: 'PropertyPro Real Estate Marketplace | AppZ Makers',
      meta_description: 'Case study of PropertyPro geolocated search directory utilizing Next.js, Prisma and Mapbox in Australia.',
      og_image: img(600, 400, 'PropertyPro Case', '8B5CF6'),
      challenges_list: 'Slow load times for heavy location searches, High friction in document uploads, Delayed agent response times, Inaccurate search filters',
      solutions_list: 'Integrated geolocated map API search layout, Prisma ORM with PostgreSQL serverless indexing, Instant messaging portal linking agents, Responsive custom search UI',
      key_features: 'Geolocated Map Search, Document Upload, Instant Messaging, Real Estate Listings, Agent Dashboard, User Profiles, Filter Queries, Application Workflows, Saved Searches, SMS Alerts',
      before_list: 'Search Lags (3s+), Paper Document Uploads, Delayed Messages, Inaccurate Map Pins, Low Conversions',
      after_list: '200% Faster Search, Secure Cloud Uploads, Instant Notifications, Pinpoint Geolocations, 45% Reg. Growth'
    }
  ],

  case_study_gallery: [
    { id: 1, case_study_id: 1, image_url: img(800, 500, 'Case 1'), caption: 'Architecture', display_order: 1 },
  ],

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

  faq_categories: [
    { id: 1, name: 'General', slug: 'general', display_order: 1, status: 'active' },
    { id: 2, name: 'Web Development', slug: 'web-development', display_order: 2, status: 'active' },
    { id: 3, name: 'Mobile Apps', slug: 'mobile-apps', display_order: 3, status: 'active' },
    { id: 4, name: 'UI/UX', slug: 'ui-ux', display_order: 4, status: 'active' },
    { id: 5, name: 'Cloud', slug: 'cloud', display_order: 5, status: 'active' },
    { id: 6, name: 'AI', slug: 'ai', display_order: 6, status: 'active' },
    { id: 7, name: 'Digital Marketing', slug: 'digital-marketing', display_order: 7, status: 'active' },
    { id: 8, name: 'Support', slug: 'support', display_order: 8, status: 'active' },
    { id: 9, name: 'Pricing', slug: 'pricing', display_order: 9, status: 'active' },
    { id: 10, name: 'Careers', slug: 'careers', display_order: 10, status: 'active' },
  ],

  faqs: [
    { id: 1, question: 'What services does AppZ Makers offer?', answer: 'We offer Web Application Development, Mobile Application Development, UI/UX Design, Data Analytics, Digital Marketing, Cloud Solutions, Software Maintenance, and AI Solutions.', category_id: 1, is_featured: 1, display_order: 1, status: 'active', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
    { id: 2, question: 'How long does a typical web project take?', answer: 'A simple website takes 4-6 weeks, while enterprise web applications may take 3-6 months depending on the complexity and integrations required.', category_id: 2, is_featured: 1, display_order: 2, status: 'active', created_at: '2026-01-02T00:00:00Z', updated_at: '2026-01-02T00:00:00Z' },
    { id: 3, question: 'Do you provide ongoing support?', answer: 'Yes, we offer 24/7 support and maintenance packages. We ensure your systems are secure, updated, and running efficiently at all times.', category_id: 8, is_featured: 1, display_order: 3, status: 'active', created_at: '2026-01-03T00:00:00Z', updated_at: '2026-01-03T00:00:00Z' },
    { id: 4, question: 'What is your development process?', answer: 'We follow Agile methodology with regular sprints, demos, and client feedback. We ensure transparency throughout the entire software development lifecycle.', category_id: 1, is_featured: 1, display_order: 4, status: 'active', created_at: '2026-01-04T00:00:00Z', updated_at: '2026-01-04T00:00:00Z' },
    { id: 5, question: 'Do you build native or cross-platform mobile apps?', answer: 'We build both. We use technologies like React Native and Flutter for cross-platform, and Swift/Kotlin for native iOS and Android apps.', category_id: 3, is_featured: 1, display_order: 5, status: 'active', created_at: '2026-01-05T00:00:00Z', updated_at: '2026-01-05T00:00:00Z' },
    { id: 6, question: 'How is your pricing structured?', answer: 'Our pricing is project-based or resource-based depending on your needs. We provide transparent quotes after the initial discovery phase.', category_id: 9, is_featured: 0, display_order: 6, status: 'active', created_at: '2026-01-06T00:00:00Z', updated_at: '2026-01-06T00:00:00Z' },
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
    { id: 1, name: 'Robert Fox', designation: 'Chairman', image: img(300, 300, 'RF'), description: 'Experienced leader in the tech industry.', linkedin: '#', display_order: 1, status: 'active' },
    { id: 2, name: 'Jane Doe', designation: 'Board Member', image: img(300, 300, 'JD'), description: 'Expert in strategic partnerships.', linkedin: '#', display_order: 2, status: 'active' },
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
    { id: 1, title: 'Projects Delivered', description: 'Successful deliveries', value: '250+', numeric_value: 250, suffix: '+', icon: 'FaProjectDiagram', display_order: 1, status: 'active' },
    { id: 2, title: 'Client Satisfaction', description: 'Trusted outcomes', value: '98%', numeric_value: 98, suffix: '%', icon: 'FaFaceSmile', display_order: 2, status: 'active' },
    { id: 3, title: 'Years Experience', description: 'Industry experience', value: '12+', numeric_value: 12, suffix: '+', icon: 'FaClock', display_order: 3, status: 'active' },
    { id: 4, title: 'Countries Served', description: 'Global presence', value: '20+', numeric_value: 20, suffix: '+', icon: 'FaGlobe', display_order: 4, status: 'active' },
    { id: 5, title: 'Enterprise Clients', description: 'Long-term partners', value: '100+', numeric_value: 100, suffix: '+', icon: 'FaBuilding', display_order: 5, status: 'active' },
  ],

  about_team: [
    { id: 1, name: 'Michael Chen', role: 'Chief Executive Officer', type: 'board', image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80&auto=format&fit=crop', linkedin: 'https://linkedin.com', display_order: 1, status: 'active' },
    { id: 2, name: 'Sarah Jenkins', role: 'Chief Operations Officer', type: 'board', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80&auto=format&fit=crop', linkedin: 'https://linkedin.com', display_order: 2, status: 'active' },
    { id: 3, name: 'David Okafor', role: 'Chief Technology Officer', type: 'board', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80&auto=format&fit=crop', linkedin: 'https://linkedin.com', display_order: 3, status: 'active' },
    { id: 4, name: 'Elena Rodriguez', role: 'Lead Frontend Developer', type: 'tech', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80&auto=format&fit=crop', linkedin: 'https://linkedin.com', display_order: 4, status: 'active' },
    { id: 5, name: 'James Wilson', role: 'Senior Backend Engineer', type: 'tech', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80&auto=format&fit=crop', linkedin: 'https://linkedin.com', display_order: 5, status: 'active' },
    { id: 6, name: 'Priya Patel', role: 'DevOps Specialist', type: 'tech', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80&auto=format&fit=crop', linkedin: 'https://linkedin.com', display_order: 6, status: 'active' },
  ],

  about_awards: [
    { id: 1, title: 'Best Digital Transformation Partner', organization: 'TechWorld Awards', year: '2025', image: img(200, 200, 'Award1', '1D4ED8'), description: 'Recognized for excellence in digital transformation.', display_order: 1, status: 'active' },
    { id: 2, title: 'Top SaaS Engineering Team', organization: 'Global IT Forum', year: '2024', image: img(200, 200, 'Award2', '22C55E'), description: 'Awarded for building scalable SaaS solutions.', display_order: 2, status: 'active' },
    { id: 3, title: 'Excellence in Cloud Solutions', organization: 'Cloud Leadership Summit', year: '2023', image: img(200, 200, 'Award3', '0F3DDE'), description: 'Honored for outstanding cloud infrastructure designs.', display_order: 3, status: 'active' },
    { id: 4, title: 'Innovation in AI Products', organization: 'AI Industry Awards', year: '2022', image: img(200, 200, 'Award4', '34D399'), description: 'Recognized for pioneering AI integration.', display_order: 4, status: 'active' },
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
