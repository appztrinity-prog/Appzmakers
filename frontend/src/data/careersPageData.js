const unsplash = (id, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const careersHeroStats = [
  { value: '50+', label: 'Expert Team' },
  { value: '12+', label: 'Years Experience' },
  { value: '500+', label: 'Projects Delivered' },
];

export const whyJoinReasons = [
  {
    title: 'A Culture of Innovation',
    description:
      'Work on exciting projects involving modern technologies, AI, web and mobile applications, and digital transformation.',
  },
  {
    title: 'Continuous Learning & Development',
    description:
      'Enhance your technical and professional skills through practical experience, mentorship, training, and knowledge sharing.',
  },
  {
    title: 'Career Growth Opportunities',
    description:
      'We encourage our people to take ownership, explore new responsibilities, develop leadership skills, and build rewarding careers.',
  },
  {
    title: 'Collaborative Team Environment',
    description:
      'Be part of a supportive and inclusive workplace where teamwork, creativity, and new ideas are valued.',
  },
  {
    title: 'Real-World Project Experience',
    description:
      'Contribute to meaningful projects for local and international clients while gaining valuable industry experience.',
  },
];

export const lifeGallery = [
  { title: 'Office', image: unsplash('1497366216548-37526070297c') },
  { title: 'Team Meetings', image: unsplash('1552664730-d307ca884978') },
  { title: 'Hackathons', image: unsplash('1517048676732-d65bc937f952') },
  { title: 'Events', image: unsplash('1540575467063-178a50c2df87') },
  { title: 'Workshops', image: unsplash('1558403194-611308249627') },
  { title: 'Celebrations', image: unsplash('1521737604893-d14cc237f11d') },
];

export const values = [
  'Innovation',
  'Integrity',
  'Teamwork',
  'Customer Success',
  'Continuous Learning',
  'Quality',
];

export const benefits = [
  {
    title: 'Career Growth & Development',
    description:
      'Build your career through practical experience, new responsibilities, leadership opportunities, and continuous professional development.',
  },
  {
    title: 'Learning & Innovation',
    description:
      'Explore new technologies, work on innovative projects, and expand your knowledge in software engineering, AI, data analytics, digital transformation, and emerging technologies.',
  },
  {
    title: 'Mentorship & Guidance',
    description:
      'Learn from experienced professionals, industry mentors, and team leaders who support your professional and personal development.',
  },
  {
    title: 'Real-World Project Experience',
    description:
      'Gain hands-on experience by contributing to real projects, solving business challenges, and developing solutions for local and international clients.',
  },
  {
    title: 'Recognition & Appreciation',
    description:
      'We value dedication, creativity, teamwork, and achievements. We believe every contribution deserves recognition and appreciation.',
  },
  {
    title: 'Collaborative Team Culture',
    description:
      'Work in a supportive environment that encourages communication, knowledge sharing, respect, teamwork, and collective success.',
  },
  {
    title: 'Ownership & Responsibility',
    description:
      'We empower our team members to take initiative, share ideas, make decisions, and contribute meaningfully to projects and organizational growth.',
  },
  {
    title: 'Continuous Skill Development',
    description:
      'Enhance your technical, communication, leadership, problem-solving, and professional skills through learning opportunities and practical exposure.',
  },
  {
    title: 'People-First Culture',
    description:
      'We believe in creating a workplace where people feel valued, respected, supported, and motivated to reach their full potential.',
  },
];

export const hiringProcess = [
  {
    title: 'Submit Your Application',
    description:
      'Explore our available career opportunities and submit your application with your updated CV and relevant details through our careers page.',
  },
  {
    title: 'Application Review',
    description:
      'Our HR and recruitment team will carefully review your application, qualifications, skills, experience, and suitability for the position.',
  },
  {
    title: 'Initial HR Discussion',
    description:
      'Shortlisted candidates will be invited for an initial discussion to understand their background, career goals, communication skills, and expectations.',
  },
  {
    title: 'Technical / Skills Assessment',
    description:
      'Depending on the position, candidates may be invited to complete a technical assessment, practical assignment, or role-specific evaluation to demonstrate their knowledge and capabilities.',
  },
  {
    title: 'Final Interview',
    description:
      'Successful candidates will proceed to a final interview with the relevant department leads or management team to discuss role expectations, responsibilities, and career opportunities.',
  },
  {
    title: 'Offer & Onboarding',
    description:
      'Selected candidates will receive an employment offer. Once accepted, our HR team will guide them through the onboarding process and welcome them to the AppZ Makers family.',
  },
];

export const internships = [
  'Software Engineering',
  'UI/UX',
  'QA',
  'Marketing',
  'Business',
];

export const employeeTestimonials = [
  {
    name: 'Nimal Perera',
    role: 'Senior Frontend Engineer',
    experience: '4 Years',
    text: 'AppZ Makers gave me the freedom to build impactful products with a strong engineering culture.',
    image: unsplash('1507003211169-0a1dd7228f2d', 300),
  },
  {
    name: 'Aisha Fernando',
    role: 'Product Designer',
    experience: '3 Years',
    text: 'The team values design thinking and collaboration. I have grown rapidly in both craft and leadership.',
    image: unsplash('1494790108377-be9c29b29330', 300),
  },
  {
    name: 'Daniel Cruz',
    role: 'DevOps Engineer',
    experience: '5 Years',
    text: 'We solve challenging enterprise problems with modern cloud and DevOps practices every day.',
    image: unsplash('1472099645785-5658abf4ff4e', 300),
  },
];

export const careersFaqs = [
  { question: 'How can I apply?', answer: 'Select an open position and click Apply Now to submit your profile and resume.' },
  { question: 'Can fresh graduates apply?', answer: 'Yes. We offer internship and entry-level opportunities for motivated graduates.' },
  { question: 'Do you offer internships?', answer: 'Yes, we offer internships across engineering, design, QA, marketing, and business.' },
  { question: 'Is remote work available?', answer: 'We offer hybrid and remote-friendly options depending on the role and team.' },
  { question: 'What is your interview process?', answer: 'Our process typically includes application review, technical discussion, HR round, and offer.' },
];

export const fallbackJobs = [
  { id: 101, title: 'Frontend Developer', slug: 'frontend-developer', department: 'Engineering', location: 'Colombo / Remote', employment_type: 'Full-time', experience: '2-4 years', salary: '$1,200 - $2,000', short_description: 'Build modern web interfaces using React and TypeScript.', skills: ['React', 'TypeScript', 'Tailwind'] },
  { id: 102, title: 'Backend Developer', slug: 'backend-developer', department: 'Engineering', location: 'Colombo', employment_type: 'Full-time', experience: '3-5 years', salary: '$1,500 - $2,500', short_description: 'Develop scalable APIs and services for enterprise products.', skills: ['Node.js', 'SQL', 'API Design'] },
  { id: 103, title: 'Full Stack Developer', slug: 'full-stack-developer', department: 'Engineering', location: 'Remote', employment_type: 'Full-time', experience: '3-6 years', salary: '$1,800 - $3,000', short_description: 'Build end-to-end web platforms and product features.', skills: ['React', 'Node.js', 'MongoDB'] },
  { id: 104, title: 'Flutter Developer', slug: 'flutter-developer', department: 'Engineering', location: 'Colombo / Remote', employment_type: 'Full-time', experience: '2-4 years', salary: '$1,200 - $2,200', short_description: 'Create cross-platform mobile applications with Flutter.', skills: ['Flutter', 'Dart', 'Firebase'] },
  { id: 105, title: 'React Developer', slug: 'react-developer', department: 'Engineering', location: 'Remote', employment_type: 'Contract', experience: '2-5 years', salary: '$1,000 - $2,200', short_description: 'Build responsive enterprise UIs with React ecosystem.', skills: ['React', 'Redux', 'Performance'] },
  { id: 106, title: 'UI/UX Designer', slug: 'ui-ux-designer', department: 'Design', location: 'Colombo', employment_type: 'Full-time', experience: '2-4 years', salary: '$900 - $1,800', short_description: 'Design user-centered experiences for web and mobile.', skills: ['Figma', 'Research', 'Prototyping'] },
  { id: 107, title: 'QA Engineer', slug: 'qa-engineer', department: 'Quality', location: 'Colombo / Remote', employment_type: 'Full-time', experience: '2-4 years', salary: '$900 - $1,700', short_description: 'Ensure software quality through manual and automated testing.', skills: ['Testing', 'Cypress', 'API Testing'] },
  { id: 108, title: 'DevOps Engineer', slug: 'devops-engineer', department: 'Infrastructure', location: 'Remote', employment_type: 'Full-time', experience: '3-6 years', salary: '$1,800 - $3,200', short_description: 'Manage CI/CD, cloud infrastructure, and platform reliability.', skills: ['AWS', 'Docker', 'Kubernetes'] },
  { id: 109, title: 'AI Engineer', slug: 'ai-engineer', department: 'AI', location: 'Remote', employment_type: 'Full-time', experience: '2-5 years', salary: '$2,000 - $3,500', short_description: 'Build and deploy AI-powered solutions for enterprise clients.', skills: ['Python', 'ML', 'LLM'] },
  { id: 110, title: 'Digital Marketing Executive', slug: 'digital-marketing-executive', department: 'Marketing', location: 'Colombo', employment_type: 'Full-time', experience: '1-3 years', salary: '$700 - $1,400', short_description: 'Run digital campaigns and optimize acquisition performance.', skills: ['SEO', 'PPC', 'Analytics'] },
  { id: 111, title: 'Business Analyst', slug: 'business-analyst', department: 'Business', location: 'Colombo / Hybrid', employment_type: 'Full-time', experience: '2-5 years', salary: '$1,000 - $2,000', short_description: 'Translate business goals into clear product requirements.', skills: ['Requirements', 'Stakeholder Mgmt', 'Process Mapping'] },
  { id: 112, title: 'Project Manager', slug: 'project-manager', department: 'Management', location: 'Hybrid', employment_type: 'Full-time', experience: '4-7 years', salary: '$2,000 - $3,800', short_description: 'Lead cross-functional teams and ensure delivery excellence.', skills: ['Agile', 'Planning', 'Leadership'] },
];
