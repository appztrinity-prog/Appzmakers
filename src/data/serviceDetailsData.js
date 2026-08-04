/**
 * Service Details / Portfolio page mock data.
 * Shape mirrors future Admin CMS + API payloads — swap getServiceDetailsBySlug with an API call.
 */

const sharedProcess = [
  { step: 1, title: 'Discovery', description: 'We analyze goals, users, constraints, and success metrics.' },
  { step: 2, title: 'Planning', description: 'Roadmaps, architecture decisions, and delivery milestones.' },
  { step: 3, title: 'UI/UX Design', description: 'Wireframes, prototypes, and design systems that convert.' },
  { step: 4, title: 'Development', description: 'Iterative builds with clean code and secure practices.' },
  { step: 5, title: 'Testing', description: 'QA, performance, security, and acceptance validation.' },
  { step: 6, title: 'Deployment', description: 'Production rollout with monitoring and rollback plans.' },
  { step: 7, title: 'Support', description: 'Ongoing optimization, SLA support, and continuous improvement.' },
];

const sharedIndustries = [
  { title: 'Healthcare', icon: 'FaHeartbeat', description: 'Secure patient systems and digital care platforms.' },
  { title: 'Finance', icon: 'FaLandmark', description: 'Compliant fintech and banking experiences.' },
  { title: 'Retail', icon: 'FaStore', description: 'Omnichannel commerce and loyalty platforms.' },
  { title: 'Education', icon: 'FaGraduationCap', description: 'Learning platforms and campus digital systems.' },
  { title: 'Manufacturing', icon: 'FaIndustry', description: 'Operations software and industrial analytics.' },
  { title: 'Real Estate', icon: 'FaBuilding', description: 'Property platforms and client portals.' },
  { title: 'Hospitality', icon: 'FaHotel', description: 'Booking, guest experience, and operations apps.' },
  { title: 'Logistics', icon: 'FaTruck', description: 'Fleet, tracking, and supply chain systems.' },
  { title: 'Government', icon: 'FaLandmark', description: 'Citizen portals and secure public services.' },
  { title: 'Insurance', icon: 'FaShieldHalved', description: 'Claims, underwriting, and policy platforms.' },
];

const sharedStats = [
  { value: 12, suffix: '+', label: 'Years Experience' },
  { value: 500, suffix: '+', label: 'Happy Clients' },
  { value: 250, suffix: '+', label: 'Projects Delivered' },
  { value: 98, suffix: '%', label: 'Client Satisfaction' },
  { value: 30, suffix: '+', label: 'Countries Served' },
];

const sharedHeroFloats = [
  { value: '12+', label: 'Years Experience' },
  { value: '250+', label: 'Projects' },
  { value: '500+', label: 'Happy Clients' },
];

const defaultTestimonials = [
  {
    name: 'Sarah Mitchell',
    role: 'CTO',
    company: 'Finora Capital',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    rating: 5,
    review: 'AppZ Makers delivered a rock-solid platform on time. The quality of engineering and communication exceeded expectations.',
  },
  {
    name: 'Daniel Okoro',
    role: 'Head of Digital',
    company: 'MediCore Health',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    rating: 5,
    review: 'They transformed our digital roadmap into a production-ready product with measurable business impact.',
  },
  {
    name: 'Elena Vargas',
    role: 'VP Product',
    company: 'RetailNest',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop',
    rating: 5,
    review: 'A true enterprise partner — strategic thinking, clean delivery, and outstanding post-launch support.',
  },
];

const defaultFaqs = [
  {
    question: 'What technologies do you use?',
    answer: 'We select modern, proven stacks based on your goals — typically React, Next.js, Node.js, Laravel, Flutter, cloud platforms, and secure data layer technologies.',
  },
  {
    question: 'How long does development take?',
    answer: 'Timelines depend on scope. MVPs often launch in 6–12 weeks, while enterprise platforms may run in phased releases over several months.',
  },
  {
    question: 'Do you provide support?',
    answer: 'Yes. We offer managed support, SLAs, monitoring, security patching, and continuous improvement after launch.',
  },
  {
    question: 'Can you modernize existing applications?',
    answer: 'Absolutely. We assess legacy systems, plan migration pathways, and modernize architecture without disrupting operations.',
  },
];

const defaultCta = {
  heading: "Let's Build Your Next Digital Product",
  description: 'Talk with our specialists about goals, timelines, and a clear delivery plan.',
  primaryLabel: 'Book Consultation',
  primaryPath: '/contact',
  secondaryLabel: 'Contact Us',
  secondaryPath: '/project-enquiry',
};

function createService(config) {
  return {
    process: sharedProcess,
    industries: sharedIndustries,
    stats: sharedStats,
    testimonials: defaultTestimonials,
    faqs: defaultFaqs,
    cta: defaultCta,
    hero: {
      floats: sharedHeroFloats,
      image:
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=900&fit=crop',
      primaryCta: { label: 'Book Consultation', path: '/contact' },
      secondaryCta: { label: 'Request Quote', path: '/quotation' },
      ...config.hero,
    },
    ...config,
  };
}

export const serviceDetailsBySlug = {
  'web-development': createService({
    slug: 'web-development',
    name: 'Web Development',
    hero: {
      heading: 'Build Enterprise Web Applications That Scale With Your Business',
      description:
        'AppZ Makers designs and engineers secure, high-performance web platforms that accelerate growth, streamline operations, and deliver measurable business outcomes.',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&h=900&fit=crop',
    },
    overview: {
      image: 'https://images.unsplash.com/photo-1551434678-e076c223a6922?w=1000&h=800&fit=crop',
      title: 'Service Overview',
      mission:
        'To deliver enterprise-grade web systems that combine reliability, security, and exceptional user experience.',
      businessValue:
        'From corporate portals to SaaS products, we help organizations modernize digital channels, reduce operational friction, and unlock new revenue streams.',
      benefits: [
        'Scalable architecture for long-term growth',
        'Security and compliance by design',
        'Fast, conversion-focused user experiences',
        'Seamless integrations with existing systems',
        'Clear delivery milestones and transparent communication',
      ],
    },
    coreServices: [
      { icon: 'FaCode', title: 'Custom Web Development', description: 'Tailored business websites and platforms built for performance.' },
      { icon: 'FaStore', title: 'E-Commerce Solutions', description: 'Secure, scalable online shopping experiences.' },
      { icon: 'FaBookOpen', title: 'CMS Development', description: 'Flexible content platforms your teams can manage easily.' },
      { icon: 'FaBuilding', title: 'Enterprise Applications', description: 'Mission-critical systems for complex organizations.' },
      { icon: 'FaMobileScreenButton', title: 'Progressive Web Apps', description: 'App-like experiences with web reach and reliability.' },
      { icon: 'FaCloud', title: 'SaaS Platforms', description: 'Multi-tenant cloud products ready for subscription growth.' },
      { icon: 'FaPuzzlePiece', title: 'API Development', description: 'Robust APIs that connect products and partners.' },
      { icon: 'FaGears', title: 'Maintenance & Support', description: 'Ongoing optimization, security, and SLA support.' },
    ],
    technologies: [
      'React', 'Next.js', 'Vue', 'Angular', 'Node.js', 'Express', 'Laravel', 'PHP',
      'Python', 'Java', '.NET', 'MySQL', 'MongoDB', 'PostgreSQL', 'Docker', 'AWS', 'Azure', 'Google Cloud',
    ],
    caseStudies: [
      {
        slug: 'fintech-dashboard',
        name: 'FinTech Analytics Platform',
        industry: 'Finance',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=520&fit=crop',
        stack: ['React', 'Node.js', 'AWS'],
        challenge: 'Fragmented reporting slowed executive decisions.',
        solution: 'Built a real-time analytics dashboard with role-based access.',
        outcome: '40% faster reporting cycles and improved operational visibility.',
      },
      {
        slug: 'ecommerce-platform',
        name: 'Multi-Vendor Commerce Hub',
        industry: 'Retail',
        image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=520&fit=crop',
        stack: ['Next.js', 'Stripe', 'PostgreSQL'],
        challenge: 'Legacy storefront could not scale peak demand.',
        solution: 'Delivered a modern commerce platform with payment automation.',
        outcome: '2.3x conversion lift during seasonal campaigns.',
      },
      {
        slug: 'saas-crm',
        name: 'Enterprise SaaS CRM',
        industry: 'Technology',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=520&fit=crop',
        stack: ['React', 'Django', 'Azure'],
        challenge: 'Sales teams needed unified customer lifecycle tools.',
        solution: 'Developed a multi-tenant CRM with workflow automation.',
        outcome: '35% improvement in pipeline velocity within 90 days.',
      },
    ],
  }),

  'mobile-app-development': createService({
    slug: 'mobile-app-development',
    name: 'Mobile App Development',
    hero: {
      heading: 'Build Mobile Experiences Customers Love and Teams Trust',
      description:
        'We create native and cross-platform mobile applications that deliver speed, security, and engagement across iOS and Android.',
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&h=900&fit=crop',
    },
    overview: {
      image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1000&h=800&fit=crop',
      title: 'Service Overview',
      mission: 'To ship mobile products that feel premium, perform under scale, and support long-term business growth.',
      businessValue:
        'Whether you need a consumer app or enterprise mobility suite, we help you launch faster with reliable architecture and store-ready delivery.',
      benefits: [
        'Native and cross-platform expertise',
        'High-performance UX for retention',
        'Secure mobile architecture',
        'Store publishing and compliance support',
        'Post-launch iteration with analytics',
      ],
    },
    coreServices: [
      { icon: 'FaMobileScreenButton', title: 'iOS App Development', description: 'Swift-based apps for Apple devices.', accent: 'green' },
      { icon: 'FaMobileAlt', title: 'Android App Development', description: 'Kotlin apps optimized for Android ecosystems.', accent: 'blue' },
      { icon: 'FaCode', title: 'React Native Apps', description: 'Cross-platform delivery with shared codebases.', accent: 'green' },
      { icon: 'FaRocket', title: 'Flutter Development', description: 'Beautiful, fast multi-platform experiences.', accent: 'blue' },
      { icon: 'FaPenRuler', title: 'Mobile UX Design', description: 'Intuitive interfaces users enjoy returning to.', accent: 'blue' },
      { icon: 'FaCloud', title: 'Backend & APIs', description: 'Scalable APIs and cloud infrastructure for mobile.', accent: 'green' },
      { icon: 'FaShieldHalved', title: 'App Security', description: 'Hardened authentication and data protection.', accent: 'blue' },
      { icon: 'FaGears', title: 'App Maintenance', description: 'Updates, monitoring, and store compliance.', accent: 'green' },
    ],
    technologies: [
      'Swift', 'Kotlin', 'React Native', 'Flutter', 'Firebase', 'Node.js', 'GraphQL',
      'PostgreSQL', 'MongoDB', 'AWS', 'Azure', 'Docker', 'Fastlane', 'Mixpanel',
    ],
    caseStudies: [
      {
        slug: 'healthtrack-app',
        name: 'HealthTrack Mobile Platform',
        industry: 'Healthcare',
        image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=520&fit=crop',
        stack: ['Flutter', 'Firebase'],
        challenge: 'Patients needed reliable remote health tracking.',
        solution: 'Built a cross-platform app with secure care workflows.',
        outcome: '62% increase in weekly active users after launch.',
      },
      {
        slug: 'food-delivery-app',
        name: 'On-Demand Delivery App',
        industry: 'Logistics',
        image: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=800&h=520&fit=crop',
        stack: ['React Native', 'Node.js'],
        challenge: 'Real-time dispatch complexity slowed operations.',
        solution: 'Delivered live tracking with automated order routing.',
        outcome: '28% reduction in average delivery time.',
      },
    ],
  }),

  'ui-ux-design': createService({
    slug: 'ui-ux-design',
    name: 'UI/UX Design',
    hero: {
      heading: 'Design Digital Experiences That Convert and Delight',
      description:
        'We craft research-backed interfaces and scalable design systems that improve usability, brand consistency, and business results.',
      image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=1200&h=900&fit=crop',
    },
    overview: {
      image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1000&h=800&fit=crop',
      title: 'Service Overview',
      mission: 'To turn complex product requirements into elegant experiences users trust.',
      businessValue:
        'Better design reduces friction, strengthens brand perception, and improves conversion across every digital touchpoint.',
      benefits: [
        'User research grounded in real behavior',
        'Conversion-focused product interfaces',
        'Reusable design systems',
        'Accessible WCAG-aligned delivery',
        'Seamless handoff to engineering',
      ],
    },
    coreServices: [
      { icon: 'FaUsers', title: 'User Research', description: 'Insights that guide confident product decisions.' },
      { icon: 'FaPenRuler', title: 'UI Design', description: 'Polished visual interfaces for web and mobile.' },
      { icon: 'FaProjectDiagram', title: 'Design Systems', description: 'Component libraries that scale with teams.' },
      { icon: 'FaRocket', title: 'Prototyping', description: 'Interactive prototypes for rapid validation.' },
      { icon: 'FaChartLine', title: 'Conversion Design', description: 'Interfaces optimized for growth outcomes.' },
      { icon: 'FaBookOpen', title: 'UX Audits', description: 'Identify friction and prioritize improvements.' },
      { icon: 'FaMobileScreenButton', title: 'Mobile UX', description: 'Gesture-friendly and retention-ready flows.' },
      { icon: 'FaGlobe', title: 'Brand Experience', description: 'Cohesive brand presence across products.' },
    ],
    technologies: [
      'Figma', 'FigJam', 'Adobe XD', 'Sketch', 'Principle', 'Framer', 'Maze', 'Hotjar', 'Notion', 'Zeplin',
    ],
    caseStudies: [
      {
        slug: 'saas-redesign',
        name: 'Enterprise SaaS Redesign',
        industry: 'Technology',
        image: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800&h=520&fit=crop',
        stack: ['Figma', 'Design System'],
        challenge: 'Complex UI caused high churn in onboarding.',
        solution: 'Rebuilt information architecture and onboarding UX.',
        outcome: '41% improvement in activation completion.',
      },
    ],
  }),

  'ai-solutions': createService({
    slug: 'ai-solutions',
    name: 'AI Solutions',
    hero: {
      heading: 'Unlock Intelligent Automation Across Your Business',
      description:
        'We design and integrate AI systems that automate operations, surface predictive insights, and enhance customer experiences.',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&h=900&fit=crop',
    },
    overview: {
      image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1000&h=800&fit=crop',
      title: 'Service Overview',
      mission: 'To deliver practical AI that creates measurable ROI — not experimental dead ends.',
      businessValue:
        'From intelligent assistants to predictive analytics, we help teams move faster with responsible, production-ready AI.',
      benefits: [
        'Production-grade ML and GenAI delivery',
        'Secure data and model governance',
        'Seamless integration into existing systems',
        'Clear success metrics from day one',
        'Human-in-the-loop operational models',
      ],
    },
    coreServices: [
      { icon: 'FaBrain', title: 'Machine Learning', description: 'Custom models for prediction and automation.' },
      { icon: 'FaHeadset', title: 'AI Chatbots', description: 'Conversational agents for support and sales.' },
      { icon: 'FaChartLine', title: 'Predictive Analytics', description: 'Forecast demand, risk, and opportunities.' },
      { icon: 'FaGlobe', title: 'Computer Vision', description: 'Image recognition and visual intelligence.' },
      { icon: 'FaBookOpen', title: 'NLP Solutions', description: 'Language models for documents and chat.' },
      { icon: 'FaPuzzlePiece', title: 'GenAI Integration', description: 'Embed generative AI into core workflows.' },
      { icon: 'FaShieldHalved', title: 'AI Governance', description: 'Responsible, secure AI rollout frameworks.' },
      { icon: 'FaGears', title: 'Workflow Automation', description: 'Automate repetitive operational decisions.' },
    ],
    technologies: [
      'Python', 'TensorFlow', 'PyTorch', 'OpenAI', 'LangChain', 'Hugging Face', 'AWS SageMaker',
      'Azure AI', 'Vertex AI', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes',
    ],
    caseStudies: [
      {
        slug: 'support-automation',
        name: 'AI Customer Support Suite',
        industry: 'Retail',
        image: 'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&h=520&fit=crop',
        stack: ['Python', 'OpenAI', 'Azure'],
        challenge: 'Support volume outpaced human agent capacity.',
        solution: 'Deployed an assisted AI agent with knowledge retrieval.',
        outcome: '55% deflection of tier-1 tickets within first quarter.',
      },
    ],
  }),

  'cloud-solutions': createService({
    slug: 'cloud-solutions',
    name: 'Cloud Solutions',
    hero: {
      heading: 'Modern Cloud Architecture Built for Scale and Resilience',
      description:
        'We architect, migrate, and optimize cloud environments that improve uptime, security, and cost efficiency.',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=900&fit=crop',
    },
    overview: {
      image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a2?w=1000&h=800&fit=crop',
      title: 'Service Overview',
      mission: 'To help organizations operate confidently on modern cloud platforms.',
      businessValue:
        'Whether migrating legacy workloads or building cloud-native products, we reduce risk while maximizing performance and ROI.',
      benefits: [
        'Secure and compliant cloud foundations',
        'Cost-aware architecture decisions',
        'High availability and disaster recovery',
        'DevOps acceleration with CI/CD',
        'Clear migration roadmaps',
      ],
    },
    coreServices: [
      { icon: 'FaCloud', title: 'AWS Cloud Services', description: 'Architecture and optimization on AWS.' },
      { icon: 'FaCloud', title: 'Azure Solutions', description: 'Enterprise migration and management on Azure.' },
      { icon: 'FaRocket', title: 'Google Cloud', description: 'GCP infrastructure and managed services.' },
      { icon: 'FaProjectDiagram', title: 'Cloud Migration', description: 'Low-risk transition from on-premises systems.' },
      { icon: 'FaShieldHalved', title: 'Cloud Security', description: 'Hardened posture and continuous compliance.' },
      { icon: 'FaGears', title: 'Serverless Architecture', description: 'Event-driven systems that scale automatically.' },
      { icon: 'FaChartLine', title: 'Cost Optimization', description: 'Reduce waste and improve cloud spend control.' },
      { icon: 'FaCog', title: 'Container Platforms', description: 'Docker and Kubernetes operations excellence.' },
    ],
    technologies: [
      'AWS', 'Azure', 'Google Cloud', 'Terraform', 'Docker', 'Kubernetes', 'Jenkins', 'GitHub Actions',
      'Prometheus', 'Grafana', 'Nginx', 'Linux', 'Python', 'Node.js',
    ],
    caseStudies: [
      {
        slug: 'cloud-migration',
        name: 'Enterprise Cloud Migration',
        industry: 'Manufacturing',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=520&fit=crop',
        stack: ['AWS', 'Terraform', 'Kubernetes'],
        challenge: 'Aging data centers limited scalability and reliability.',
        solution: 'Executed phased cloud migration with zero major downtime.',
        outcome: '33% infrastructure cost reduction with higher uptime.',
      },
    ],
  }),

  'digital-marketing': createService({
    slug: 'digital-marketing',
    name: 'Digital Marketing',
    hero: {
      heading: 'Performance Marketing That Turns Attention Into Revenue',
      description:
        'We plan and execute growth programs that attract qualified demand, nurture prospects, and improve conversion.',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=900&fit=crop',
    },
    overview: {
      image: 'https://images.unsplash.com/photo-1557838923-2985c318be48?w=1000&h=800&fit=crop',
      title: 'Service Overview',
      mission: 'To build sustainable acquisition engines powered by data and brand clarity.',
      businessValue:
        'Our campaigns connect marketing investment to pipeline and revenue, with transparent reporting and continuous optimization.',
      benefits: [
        'Qualified B2B and B2C lead growth',
        'Channel strategy grounded in ROI',
        'Full-funnel conversion optimization',
        'Brand visibility with measurable impact',
        'Transparent analytics and reporting',
      ],
    },
    coreServices: [
      { icon: 'FaChartLine', title: 'SEO Optimization', description: 'Organic visibility and content authority.' },
      { icon: 'FaBullhorn', title: 'PPC Campaigns', description: 'Paid acquisition with clear ROI targets.' },
      { icon: 'FaBookOpen', title: 'Content Marketing', description: 'Strategic content that educates and converts.' },
      { icon: 'FaUsers', title: 'Social Media Marketing', description: 'Audience engagement across platforms.' },
      { icon: 'FaRocket', title: 'Conversion Optimization', description: 'Improve landing and funnel performance.' },
      { icon: 'FaHeadset', title: 'Email Marketing', description: 'Lifecycle campaigns and automation.' },
      { icon: 'FaTrophy', title: 'Brand Growth', description: 'Positioning that wins attention and trust.' },
      { icon: 'FaProjectDiagram', title: 'Analytics Reporting', description: 'Actionable growth metrics for leadership.' },
    ],
    technologies: [
      'Google Ads', 'Meta Ads', 'GA4', 'Search Console', 'HubSpot', 'Mailchimp', 'Semrush', 'Ahrefs', 'Hotjar', 'Looker Studio',
    ],
    caseStudies: [
      {
        slug: 'b2b-pipeline',
        name: 'B2B Pipeline Acceleration',
        industry: 'Technology',
        image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=520&fit=crop',
        stack: ['Google Ads', 'HubSpot', 'SEO'],
        challenge: 'Inbound lead quality was inconsistent and expensive.',
        solution: 'Rebuilt funnel strategy with content and paid synergy.',
        outcome: '3.1x improvement in qualified opportunity volume.',
      },
    ],
  }),

  'data-analytics': createService({
    slug: 'data-analytics',
    name: 'Data Analytics',
    hero: {
      heading: 'Turn Complex Data Into Clear Business Decisions',
      description:
        'We build analytics platforms, warehouses, and executive dashboards that make performance visible and actionable.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=900&fit=crop',
    },
    overview: {
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000&h=800&fit=crop',
      title: 'Service Overview',
      mission: 'To give leadership trustworthy insight at the moment decisions are made.',
      businessValue:
        'Unified data infrastructure and BI reduce guesswork, improve forecasting, and surface opportunities earlier.',
      benefits: [
        'Single source of truth for metrics',
        'Executive-ready dashboards',
        'Automated reporting pipelines',
        'Scalable warehouse architecture',
        'Predictive analytics readiness',
      ],
    },
    coreServices: [
      { icon: 'FaChartLine', title: 'Business Intelligence', description: 'KPI dashboards for leadership teams.' },
      { icon: 'FaCloud', title: 'Data Warehousing', description: 'Centralized storage and ETL pipelines.' },
      { icon: 'FaGlobe', title: 'Power BI Dashboards', description: 'Interactive Microsoft Power BI reports.' },
      { icon: 'FaProjectDiagram', title: 'Big Data Solutions', description: 'Process and analyze massive datasets.' },
      { icon: 'FaGears', title: 'Reporting Automation', description: 'Scheduled insights delivered reliably.' },
      { icon: 'FaUsers', title: 'Customer Analytics', description: 'Behavior, retention, and cohort insight.' },
      { icon: 'FaTrophy', title: 'Sales Analytics', description: 'Pipeline and conversion intelligence.' },
      { icon: 'FaBrain', title: 'Predictive BI', description: 'Forward-looking models for planning.' },
    ],
    technologies: [
      'Power BI', 'Tableau', 'Looker', 'Python', 'SQL', 'dbt', 'Snowflake', 'BigQuery',
      'PostgreSQL', 'Apache Spark', 'Airflow', 'AWS', 'Azure',
    ],
    caseStudies: [
      {
        slug: 'executive-bi',
        name: 'Executive BI Transformation',
        industry: 'Finance',
        image: 'https://images.unsplash.com/photo-1543286386-713bdd548da4?w=800&h=520&fit=crop',
        stack: ['Power BI', 'Azure', 'SQL'],
        challenge: 'Leadership relied on delayed spreadsheet reporting.',
        solution: 'Implemented automated warehouse and self-serve dashboards.',
        outcome: 'Reporting latency dropped from days to near real time.',
      },
    ],
  }),

  'software-maintenance': createService({
    slug: 'software-maintenance',
    name: 'Software Maintenance',
    hero: {
      heading: 'Keep Critical Systems Stable, Secure, and Future-Ready',
      description:
        'Our maintenance programs protect uptime, reduce technical debt, and keep platforms evolving with your business.',
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&h=900&fit=crop',
    },
    overview: {
      image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1000&h=800&fit=crop',
      title: 'Service Overview',
      mission: 'To provide dependable engineering support that keeps production systems healthy.',
      businessValue:
        'Predictable maintenance reduces downtime risk, improves performance, and frees internal teams to focus on innovation.',
      benefits: [
        'SLA-backed response and resolution',
        'Proactive monitoring and alerting',
        'Continuous security patching',
        'Performance and reliability gains',
        'Planned release management',
      ],
    },
    coreServices: [
      { icon: 'FaCog', title: 'Bug Fixing', description: 'Fast issue resolution with root-cause analysis.' },
      { icon: 'FaRocket', title: 'Performance Tuning', description: 'Speed and efficiency improvements.' },
      { icon: 'FaShieldHalved', title: 'Security Patching', description: 'Continuous hardening and updates.' },
      { icon: 'FaChartLine', title: 'Monitoring & Alerts', description: 'Proactive incident detection.' },
      { icon: 'FaGears', title: 'Version Upgrades', description: 'Stay current with modern dependencies.' },
      { icon: 'FaHeadset', title: 'Support SLA', description: 'Dedicated support with clear response times.' },
      { icon: 'FaBuilding', title: 'Legacy Sustainment', description: 'Maintain critical older enterprise systems.' },
      { icon: 'FaProjectDiagram', title: 'Release Management', description: 'Safe, controlled production deployments.' },
    ],
    technologies: [
      'New Relic', 'Datadog', 'Sentry', 'PagerDuty', 'Docker', 'Kubernetes', 'AWS', 'Azure',
      'Jenkins', 'GitHub Actions', 'Linux', 'PostgreSQL', 'MySQL', 'Redis',
    ],
    caseStudies: [
      {
        slug: 'reliability-program',
        name: 'Platform Reliability Program',
        industry: 'Insurance',
        image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=520&fit=crop',
        stack: ['Datadog', 'AWS', 'Kubernetes'],
        challenge: 'Frequent incidents disrupted customer-facing services.',
        solution: 'Introduced SRE practices, monitoring, and release controls.',
        outcome: '99.95% uptime achieved across critical services.',
      },
    ],
  }),
};

/** Resolve details by slug. Ready to replace with API: GET /services/:slug/details */
export function getServiceDetailsBySlug(slug) {
  if (!slug) return null;
  return serviceDetailsBySlug[slug] || null;
}

export function getAllServiceDetailSlugs() {
  return Object.keys(serviceDetailsBySlug);
}
