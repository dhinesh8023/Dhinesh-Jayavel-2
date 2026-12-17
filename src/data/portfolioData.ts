export type SectionId =
  | 'home'
  | 'about'
  | 'skills'
  | 'projects'
  | 'education'
  | 'certificates'
  | 'services'
  | 'contact';

export interface SectionNavItem {
  id: SectionId;
  label: string;
  index: number;
  zoneTitle: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend & Data' | 'Languages' | 'Tools & AI';
  description: string;
  proficiency?: number; // Present ONLY when verified in existing portfolio
  accent: 'magenta' | 'gold' | 'purple';
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  availabilityNote?: string;
  accentColor: string;
}

export interface MiniProjectItem {
  id: string;
  number: string;
  title: string;
  description: string;
  screenshotUrl: string;
  techStack: string[];
  githubUrl: string;
}

export interface EducationMilestone {
  id: string;
  period: string;
  title: string;
  institution: string;
  location: string;
  highlight: string;
  details: string[];
  zOffset: number;
}

export interface CertificateItem {
  id: string;
  title: string;
  provider: string;
  date: string;
  category: 'Internship' | 'Course' | 'Hackathon' | 'Workshop';
  imageUrl: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export const SECTIONS: SectionNavItem[] = [
  { id: 'home', label: 'Home', index: 0, zoneTitle: '3D Automotive Garage' },
  { id: 'about', label: 'About', index: 1, zoneTitle: '3D Profile Chamber' },
  { id: 'skills', label: 'Skills', index: 2, zoneTitle: '3D Technology Universe' },
  { id: 'projects', label: 'Projects', index: 3, zoneTitle: '3D Project Showroom' },
  { id: 'education', label: 'Education', index: 4, zoneTitle: '3D Road Timeline' },
  { id: 'certificates', label: 'Certificates', index: 5, zoneTitle: '360° Certificate Gallery' },
  { id: 'services', label: 'Services', index: 6, zoneTitle: '3D Developer Workspace' },
  { id: 'contact', label: 'Contact', index: 7, zoneTitle: '3D Communication Space' },
];

export const PROFILE = {
  fullName: 'DHINESH JAYAVEL',
  shortName: 'Dhinesh J',
  degree: 'B.Tech Information Technology Student',
  headlineRoles: 'Future Full Stack Developer | UI/UX Designer',
  subRoles: 'Future Full Stack Developer · UI/UX Designer · AI & ML Enthusiast',
  tagline: 'Turning ideas into interactive digital experiences.',
  bioPrimary:
    'Pre-final year B.Tech Information Technology undergraduate at Hindusthan College of Engineering and Technology, passionate about turning conceptual designs into responsive, high-performing full-stack web applications and AI-assisted systems.',
  bioSecondary:
    'Proven real-world experience through two web development internships at Glowlogics and Saiket Systems, competitive hackathons including Hackace 2026 and Smart India Hackathon (SIH-26190), and end-to-end product engineering.',
  educationBadge: {
    program: 'B.Tech Information Technology',
    institution: 'Hindusthan College of Engineering and Technology',
    duration: '2024–2028',
    cgpa: '7.5',
    location: 'Coimbatore, Tamil Nadu, India',
  },
  aboutHighlights: [
    'Strong problem-solving & data structures mindset',
    'Hands-on React, JavaScript, Node.js & Python experience',
    '2x Web Development Internships (Glowlogics & Saiket Systems)',
    'Hackace 2026 & Smart India Hackathon (SIH-26190) participant',
  ],
  photoUrl: '/assets/aistudio/Portfolio_image__e70df6fa.jpeg',
  resumeUrl: '/assets/Dhinesh_Jayavel_Resume.pdf',
  resumeApiUrl: '/api/resume',
  resumeFilename: 'Dhinesh_Jayavel_Resume.pdf',
  email: 'dhineshjayavel35@gmail.com',
  phone: '+91 93639 30584',
  phoneHref: 'tel:+919363930584',
  location: 'Coimbatore & Dharmapuri, Tamil Nadu, India',
  socials: {
    github: 'https://github.com/dhinesh8023',
    linkedin: 'https://www.linkedin.com/in/dhinesh-j-129a66315',
    whatsapp: 'https://wa.me/919363930584',
    email: 'mailto:dhineshjayavel35@gmail.com',
  },
};

export const SKILLS: SkillItem[] = [
  {
    id: 'html',
    name: 'HTML',
    category: 'Frontend',
    description: 'Semantic HTML5 architecture, accessible landmarks, forms, and SEO-ready document structure.',
    proficiency: 88,
    accent: 'magenta',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Frontend',
    description: 'Responsive Flexbox & Grid layouts, custom properties, fluid typography, and Tailwind CSS workflows.',
    proficiency: 88,
    accent: 'gold',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Languages',
    description: 'ES6+ modules, async/await, DOM engineering, REST API integration, and browser event systems.',
    proficiency: 80,
    accent: 'gold',
  },
  {
    id: 'react',
    name: 'React.js',
    category: 'Frontend',
    description: 'Modular functional components, Hooks, state architecture, routing, and Vite single-page apps.',
    proficiency: 74,
    accent: 'magenta',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend & Data',
    description: 'Server-side JavaScript runtime for RESTful services, tooling, and full-stack application backends.',
    accent: 'purple',
  },
  {
    id: 'expressjs',
    name: 'Express.js',
    category: 'Backend & Data',
    description: 'Middleware pipelines, structured API routing, validation, and backend integration.',
    accent: 'magenta',
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Languages',
    description: 'Object-oriented programming, core data structures, and algorithmic problem solving.',
    accent: 'gold',
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Languages',
    description: 'Scripting, OOP, data preprocessing, exploratory analysis, and machine learning pipelines.',
    proficiency: 72,
    accent: 'gold',
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'Backend & Data',
    description: 'Relational schema design, joins, filtering, and MySQL query optimization.',
    proficiency: 70,
    accent: 'purple',
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'Backend & Data',
    description: 'Document-oriented collections, schema modeling, and full-stack persistence.',
    accent: 'magenta',
  },
  {
    id: 'git-github',
    name: 'Git and GitHub',
    category: 'Tools & AI',
    description: 'Version control, feature branching, pull requests, and collaborative team repositories.',
    proficiency: 84,
    accent: 'gold',
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'Tools & AI',
    description: 'Component systems, wireframing, interactive UI/UX prototypes, and responsive design specs.',
    accent: 'magenta',
  },
  {
    id: 'postman',
    name: 'Postman',
    category: 'Tools & AI',
    description: 'REST API endpoint testing, request payload debugging, and response verification.',
    accent: 'gold',
  },
  {
    id: 'linux',
    name: 'Linux',
    category: 'Tools & AI',
    description: 'Command-line workflows, shell navigation, process management, and developer environment setup.',
    accent: 'purple',
  },
  {
    id: 'firebase',
    name: 'Firebase',
    category: 'Backend & Data',
    description: 'Cloud application hosting, authentication integration, and real-time web app services.',
    accent: 'gold',
  },
  {
    id: 'machine-learning',
    name: 'Machine Learning',
    category: 'Tools & AI',
    description: 'Scikit-Learn regression and classification models, EDA, and predictive analytics workflows.',
    accent: 'magenta',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'justicevault-ai',
    number: '01',
    title: 'JUSTICEVAULT AI',
    subtitle: 'Secure Digital Document Management System',
    description:
      'Secure AI-powered digital evidence and document management platform built for courts and law enforcement (SIH-26190), featuring chain-of-custody tracking, KYC face authentication, and multi-language statement verification.',
    features: [
      'Tamper-evident digital evidence & document vault',
      'Chain-of-custody audit trail tracking',
      'KYC face authentication & multi-language statement verification',
    ],
    techStack: ['React', 'TypeScript', 'Node.js', 'AI Integration'],
    githubUrl: 'https://github.com/dhinesh8023/SIH-26190',
    liveUrl: 'https://justicevault.ai.studio',
    accentColor: '#FF32C8',
  },
  {
    id: 'drive-legal-ai',
    number: '02',
    title: 'Drive Legal AI',
    subtitle: 'AI-Assisted Road Safety Application',
    description:
      'An intelligent legal and traffic safety advisor that helps road users understand traffic regulations, penalties, safety protocols, and driving laws through an interactive AI interface.',
    features: [
      'Real-time traffic rule & compliance guidance',
      'Clear penalty breakdown and road safety protocols',
      'Deployed production web interface on Vercel',
    ],
    techStack: ['React', 'AI API', 'Vercel'],
    githubUrl: 'https://github.com/dhinesh8023/Drive-with-Legal-using-AI',
    liveUrl: 'https://drive-legal-ai-gray.vercel.app',
    accentColor: '#D9A441',
  },
  {
    id: 'campus-lost-found',
    number: '03',
    title: 'Campus Lost & Found',
    subtitle: 'College Lost and Found Platform',
    description:
      'A community-driven campus web application enabling students to report, browse, search, and reclaim lost belongings across campus with status updates and category filtering.',
    features: [
      'Item reporting workflow with status tracking',
      'Instant search and category-based filtering',
      'Persistent client-side storage via LocalStorage',
    ],
    techStack: ['JavaScript', 'HTML5', 'CSS3', 'LocalStorage'],
    githubUrl: 'https://github.com/dhinesh8023/Campus-L-T',
    liveUrl: 'https://dhinesh8023.github.io/Campus-L-T/',
    accentColor: '#FF32C8',
  },
  {
    id: 'study-material',
    number: '04',
    title: 'Study Material Management System',
    subtitle: 'Centralized Academic Repository',
    description:
      'A centralized academic repository that streamlines subject-wise access to study notes, syllabus references, and university resources with a clean responsive UI.',
    features: [
      'Subject-wise categorized notes and syllabus references',
      'Fast responsive browsing across desktop and mobile',
      'Live Vercel deployment for instant student access',
    ],
    techStack: ['React', 'Vite', 'Tailwind CSS'],
    githubUrl: 'https://github.com/dhinesh8023/Study-Material',
    liveUrl: 'https://study-material-6gje.vercel.app',
    accentColor: '#D9A441',
  },
  {
    id: 'weather-app',
    number: '05',
    title: 'Real-Time Weather Application',
    subtitle: 'Live Atmospheric Forecast Interface',
    description:
      'A responsive weather application designed to fetch and visualize real-time temperature, humidity, wind speed, and regional forecast conditions through asynchronous REST API calls.',
    features: [
      'City-based live weather search and condition metrics',
      'Temperature, humidity, and wind telemetry display',
      'Responsive single-screen forecast layout',
    ],
    techStack: ['JavaScript', 'REST API', 'HTML5', 'CSS3'],
    availabilityNote: 'Local build — source repository not yet published publicly',
    accentColor: '#9E5CFF',
  },
  {
    id: 'house-price-prediction',
    number: '06',
    title: 'House Price Prediction',
    subtitle: 'Machine Learning Regression Project',
    description:
      'An end-to-end Machine Learning regression project predicting California district median house prices, benchmarking Multiple Linear Regression against Degree-2 Polynomial Regression with residual diagnostics.',
    features: [
      'Data preprocessing & exploratory feature interaction analysis',
      'Multiple Linear & Degree-2 Polynomial Regression models',
      'Diagnostic plots and comparative model evaluation metrics',
    ],
    techStack: ['Python', 'Scikit-Learn', 'Jupyter Notebook', 'Regression'],
    githubUrl: 'https://github.com/dhinesh8023/House-Price-Prediction-ML',
    accentColor: '#D9A441',
  },
  {
    id: 'personal-expense-tracker',
    number: '07',
    title: 'Personal Expense Tracker',
    subtitle: 'UI/UX Design Project',
    description:
      'A structured personal finance interface designed in Figma with clear spending categorization, monthly budget visibility, transaction flow ergonomics, and visual balance.',
    features: [
      'Modular card hierarchy and category breakdown views',
      'Streamlined expense entry and budget tracking user flows',
      'High-contrast dark-and-accent visual design system',
    ],
    techStack: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping'],
    availabilityNote: 'UI/UX design concept — case study prototype',
    accentColor: '#FF32C8',
  },
  {
    id: 'jayavel-events-catering',
    number: '08',
    title: 'Jayavel Events & Catering',
    subtitle: 'Wedding Events & Catering Booking Platform',
    description:
      'A responsive event management and catering showcase website highlighting wedding stage decorations, curated banquet menus, event service packages, and direct online booking.',
    features: [
      'Wedding stage decoration & event service showcase',
      'Curated catering menus & customizable event packages',
      'Direct event inquiry & booking workflow on Vercel',
    ],
    techStack: ['React', 'Tailwind CSS', 'Responsive UI', 'Vercel'],
    githubUrl: 'https://github.com/dhinesh8023/Jayavel-event-decorators',
    liveUrl: 'https://jayavel-events-caters-dpi.vercel.app/',
    accentColor: '#D9A441',
  },
];

export const MINI_PROJECTS: MiniProjectItem[] = [
  {
    id: 'mini-todo',
    number: 'Mini · 01',
    title: 'To-Do Web Application',
    description: 'Interactive task manager with task creation, completion toggles, and LocalStorage persistence.',
    screenshotUrl: '/assets/minis/todo.png',
    techStack: ['JavaScript', 'CSS3', 'LocalStorage'],
    githubUrl:
      'https://github.com/dhinesh8023/Intern_2/tree/fe1400ee09f42673551ca875a5d9c72bd297c642/Intern%202/To-Do',
  },
  {
    id: 'mini-blog',
    number: 'Mini · 02',
    title: 'Web of JD — Blog Platform',
    description: 'Multi-section editorial blog layout crafted with responsive CSS Grid and modern typography.',
    screenshotUrl: '/assets/minis/blog.png',
    techStack: ['HTML5', 'CSS3', 'Responsive'],
    githubUrl:
      'https://github.com/dhinesh8023/Intern_2/tree/fe1400ee09f42673551ca875a5d9c72bd297c642/Intern%202/Blog%20post',
  },
  {
    id: 'mini-grade',
    number: 'Mini · 03',
    title: 'Grade & Performance Calculator',
    description: 'Student utility web application computing cumulative grades, percentages, and classifications.',
    screenshotUrl: '/assets/minis/grade.png',
    techStack: ['JavaScript', 'HTML5', 'CSS3'],
    githubUrl:
      'https://github.com/dhinesh8023/Intern_2/tree/fe1400ee09f42673551ca875a5d9c72bd297c642/Intern%202/Clone%20webpage',
  },
  {
    id: 'mini-product',
    number: 'Mini · 04',
    title: 'E-Commerce Product Card',
    description: 'Responsive product showcase component with variant selectors, ratings, and hover transitions.',
    screenshotUrl: '/assets/minis/product-card.png',
    techStack: ['HTML5', 'CSS3', 'UI/UX'],
    githubUrl:
      'https://github.com/dhinesh8023/Intern_2/tree/fe1400ee09f42673551ca875a5d9c72bd297c642/Intern%202/Product%20Card',
  },
  {
    id: 'mini-quiz',
    number: 'Mini · 05',
    title: 'Interactive Quiz Application',
    description: 'Timed multiple-choice web quiz with live scoring tally and visual answer verification.',
    screenshotUrl: '/assets/minis/quiz.png',
    techStack: ['JavaScript', 'DOM', 'CSS3'],
    githubUrl:
      'https://github.com/dhinesh8023/Intern_2/tree/fe1400ee09f42673551ca875a5d9c72bd297c642/Intern%202/Quiz%20app',
  },
  {
    id: 'mini-responsive',
    number: 'Mini · 06',
    title: 'Adaptive Landing Page',
    description: 'Mobile-first responsive layout built with fluid clamp() typography and adaptive flex containers.',
    screenshotUrl: '/assets/minis/responsive.png',
    techStack: ['HTML5', 'CSS3', 'Mobile-First'],
    githubUrl:
      'https://github.com/dhinesh8023/Intern_2/tree/fe1400ee09f42673551ca875a5d9c72bd297c642/Intern%202/Responisve%20webpage',
  },
];

export const EDUCATION_MILESTONES: EducationMilestone[] = [
  {
    id: 'btech-it',
    period: '2024 – 2028',
    title: 'Started B.Tech Information Technology',
    institution: 'Hindusthan College of Engineering and Technology',
    location: 'Coimbatore, Tamil Nadu, India',
    highlight: 'Current CGPA: 7.5',
    details: [
      '2024 – Started B.Tech Information Technology',
      '2024–2028 – Hindusthan College of Engineering and Technology',
      'Coursework: Data Structures & Algorithms, DBMS, Web Development, Computer Networks, Operating Systems',
    ],
    zOffset: 0,
  },
  {
    id: 'hsc-12',
    period: '2023 – 2024',
    title: 'Higher Secondary Certificate (12th)',
    institution: 'Pachamuthu Matric Higher Secondary School',
    location: 'Dharmapuri, Tamil Nadu',
    highlight: 'Score: 85%',
    details: ['Stream: Mathematics & Biology', 'Developed analytical foundation in logic and computational systems'],
    zOffset: -4.8,
  },
  {
    id: 'sslc-10',
    period: '2021 – 2022',
    title: 'Secondary School Leaving Certificate (10th)',
    institution: 'Carmel Matriculation School',
    location: 'Dharmapuri, Tamil Nadu',
    highlight: 'Score: 90%',
    details: ['Stream: General Studies', 'Built disciplined problem-solving and academic fundamentals'],
    zOffset: -9.6,
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-glowlogics-intern',
    title: 'Web Development Intern',
    provider: 'Glowlogics',
    date: 'Feb – May 2026',
    category: 'Internship',
    imageUrl: '/assets/certs/glowlogics-intern.png',
  },
  {
    id: 'cert-saiket-intern',
    title: 'Web Development Intern',
    provider: 'Saiket Systems',
    date: 'June – July 2026',
    category: 'Internship',
    imageUrl: '/assets/certs/saiket-intern.png',
  },
  {
    id: 'cert-glowlogics-course',
    title: 'Full Stack Development',
    provider: 'Glowlogics',
    date: 'Feb – May 2026',
    category: 'Course',
    imageUrl: '/assets/certs/glowlogics-fullstack.png',
  },
  {
    id: 'cert-infosys-python',
    title: 'Python Foundation Certification',
    provider: 'Infosys Springboard',
    date: 'May 2026',
    category: 'Course',
    imageUrl: '/assets/certs/infosys-python.png',
  },
  {
    id: 'cert-hackace-2026',
    title: 'Hackace 2026',
    provider: 'National Level Hackathon',
    date: '2026',
    category: 'Hackathon',
    imageUrl: '/assets/certs/hackace-2026.png',
  },
  {
    id: 'cert-edc-2025',
    title: 'Entrepreneurship Development Cell',
    provider: 'Innovation Cell',
    date: '2025',
    category: 'Workshop',
    imageUrl: '/assets/certs/edc-2025.jpeg',
  },
  {
    id: 'cert-pumo-2025',
    title: 'Pumo Tech Workshop',
    provider: 'Technical Workshop',
    date: '2025',
    category: 'Workshop',
    imageUrl: '/assets/certs/pumo-tech-2025.jpeg',
  },
  {
    id: 'cert-be10x-2025',
    title: 'Be10x AI & Tech Workshop',
    provider: 'AI Tools & Productivity',
    date: '2025',
    category: 'Workshop',
    imageUrl: '/assets/certs/be10x-2025.png',
  },
  {
    id: 'cert-code-clash-2026',
    title: 'Code Clash Hackathon',
    provider: 'Unstop · IGDTUW Delhi',
    date: '2026',
    category: 'Hackathon',
    imageUrl: '/assets/certs/code-clash-unstop.png',
  },
  {
    id: 'cert-infosys-genai',
    title: 'Generative Models for Developers',
    provider: 'Infosys Springboard',
    date: 'Dec 2026',
    category: 'Course',
    imageUrl: '/assets/certs/infosys-generative-models.png',
  },
  {
    id: 'cert-infosys-ai',
    title: 'Introduction to Artificial Intelligence',
    provider: 'Infosys Springboard',
    date: 'Dec 2026',
    category: 'Course',
    imageUrl: '/assets/certs/infosys-intro-ai.png',
  },
  {
    id: 'cert-mongodb-basics',
    title: 'MongoDB Basics for Students',
    provider: 'MongoDB University',
    date: 'Jul 2026',
    category: 'Course',
    imageUrl: '/assets/certs/mongodb-basics-2026.png',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'svc-web',
    number: '01',
    title: 'Web Development',
    summary:
      'Production-ready websites engineered for speed, accessibility, responsive layout integrity, and clean deployment pipelines.',
    deliverables: ['Semantic HTML5 & Modern CSS', 'SEO & Performance Tuning', 'Vercel & Cloud Deployment'],
  },
  {
    id: 'svc-fullstack',
    number: '02',
    title: 'Full Stack Development',
    summary:
      'End-to-end web applications uniting reactive user interfaces with Node.js, Express.js, REST APIs, MongoDB, SQL, and Firebase.',
    deliverables: ['RESTful API Architecture', 'Database Modeling (SQL / MongoDB)', 'Authentication & Persistence'],
  },
  {
    id: 'svc-frontend',
    number: '03',
    title: 'Frontend Development',
    summary:
      'Component-driven interfaces using React.js, ES6+ JavaScript, TypeScript, Tailwind CSS, and interactive 3D motion.',
    deliverables: ['Modular React & Hooks', 'Responsive Breakpoint Systems', 'Interactive State Flows'],
  },
  {
    id: 'svc-backend',
    number: '04',
    title: 'Backend Development',
    summary:
      'Reliable server logic, structured API endpoints, data validation, and Postman-verified integration layers.',
    deliverables: ['Node.js & Express.js Services', 'Input Validation & Security', 'API Testing & Debugging'],
  },
  {
    id: 'svc-uiux',
    number: '05',
    title: 'UI/UX Design',
    summary:
      'Human-centered wireframes, interactive Figma prototypes, and cohesive visual systems crafted before writing code.',
    deliverables: ['Figma Wireframes & Systems', 'Interactive Prototypes', 'Mobile-First Ergonomics'],
  },
  {
    id: 'svc-aiml',
    number: '06',
    title: 'AI/ML Projects',
    summary:
      'Practical machine learning regression/classification workflows in Python and AI-integrated web applications.',
    deliverables: ['Python & Scikit-Learn Pipelines', 'Data Preprocessing & EDA', 'AI-Assisted Web Interfaces'],
  },
];
