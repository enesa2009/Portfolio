
export const SKILL_GROUPS = [
  {
    id: 'programming',
    title: 'Programming & Development',
    caption: 'Languages and frameworks used to build applications and interactive experiences.',
    items: ['Python', 'Java', 'JavaScript', 'HTML', 'CSS', 'Flask'],
  },
  {
    id: 'data',
    title: 'Data & Technology',
    caption: 'Tools and technologies for data processing, application development and version control.',
    items: ['Pandas', 'NumPy', 'SQLite', 'SQLAlchemy', 'GitHub', 'VS Code'],
  },
  {
    id: 'emerging',
    title: 'Emerging Technologies',
    caption: 'Exploring intelligent systems, machine learning, physical computing and robotics.',
    items: [
      'Artificial Intelligence',
      'Machine Learning',
      'Data Science',
      'Computer Vision',
      'Robotics',
      'Raspberry Pi & Arduino',
    ],
  },
];

// STUDIO SECTION

export type StudioService = {
  id: string;
  number: string;
  spanWide: boolean;
  title: string;
  description: string;
  deliverables: string[];
};

export const STUDIO_SERVICES: StudioService[] = [
  {
    id: 'web-development',
    number: '01',
    spanWide: false,
    title: 'Web Development',
    description: 'Building responsive websites and digital experiences with modern web technologies.',
    deliverables: ['Responsive layouts', 'Interactive components', 'Frontend development'],
  },
  {
    id: 'application-development',
    number: '02',
    spanWide: false,
    title: 'Application Development',
    description: 'Creating practical applications that solve problems through thoughtful design and programming.',
    deliverables: ['Python applications', 'Database integration', 'User-focused features'],
  },
  {
    id: 'data-ai',
    number: '03',
    spanWide: true,
    title: 'Data & AI Projects',
    description: 'Exploring how data, automation and artificial intelligence can be used to develop useful solutions.',
    deliverables: ['Data analysis', 'AI prototypes', 'Problem-solving tools'],
  },
];

export const STUDIO_PROCESS = [
  {
    number: '01',
    timeframe: 'Step 1',
    title: 'Understand',
    description: 'Start by understanding the problem, the intended audience and what the project needs to achieve.',
  },
  {
    number: '02',
    timeframe: 'Step 2',
    title: 'Design & Build',
    description: 'Plan the approach, develop the core features and turn the idea into a working prototype.',
  },
  {
    number: '03',
    timeframe: 'Step 3',
    title: 'Test & Refine',
    description: 'Review the result, test functionality and make improvements based on feedback.',
  },
];

export const STUDIO_PROOF = [
  {
    id: 'focusflow',
    label: 'Personal project',
    title: 'FocusFlow',
    summary: 'A Python and Flask revision platform designed to help students organise tasks, notes and revision.',
  },
  {
    id: 'google-ai',
    label: 'AI experience',
    title: 'Google AI Connect',
    summary: 'Explored practical applications of artificial intelligence through collaborative projects and workshops.',
  },
  {
    id: 'gsk',
    label: 'Hackathon',
    title: 'GSK ConnectWell',
    summary: 'Collaborated on a youth wellbeing-focused project, exploring how technology and data could support users.',
  },
];

// ABOUT SECTION

export const EDUCATION_ITEMS = [
  {
    id: 'ucl-academy',
    institution: 'The UCL Academy',
    period: 'Sixth Form',
    qualification: 'A-levels',
    highlight: 'Predicted AAB',
    details: ['Computer Science (OCR)', 'Mathematics (Edexcel)', 'Physics (OCR)'],
  },
  {
    id: 'gcse',
    institution: 'The UCL Academy',
    period: 'Secondary Education',
    qualification: 'GCSEs',
    highlight: '10 GCSEs',
    details: [
      'Developed foundations across mathematics, sciences and humanities.',
      'Built an interest in problem-solving, technology and analytical thinking.',
    ],
  },
];

export const CREDENTIALS = [
  {
    id: 'senior-maths-challenge',
    issuer: 'UK Mathematics Trust',
    title: 'Senior Mathematical Challenge — Silver Award',
    detail: 'Recognised for mathematical problem-solving and logical reasoning.',
  },
  {
    id: 'ai-engineering-society',
    issuer: 'The UCL Academy',
    title: 'AI & Engineering Society President',
    detail: 'Lead and organise a student society exploring artificial intelligence, engineering and technology.',
  },
  {
    id: 'student-leadership',
    issuer: 'The UCL Academy',
    title: 'Head Student',
    detail: 'Represent students and contribute to school events, communication and leadership activities.',
  },
];

// PROJECT MOCKUPS

export type ProjectMockupType =
  | 'datalens'
  | 'focusflow'
  | 'venue-valet'
  | 'study-room'
  | 'agrismart';

export type FocusFlowTask = {
  id: string;
  title: string;
  subject: string;
  slot: string;
  completed: boolean;
};

export const FOCUSFLOW_INITIAL_TASKS: FocusFlowTask[] = [
  {
    id: 'task-1',
    title: 'Review algorithms and complexity',
    subject: 'Computer Science',
    slot: '16:00',
    completed: true,
  },
  {
    id: 'task-2',
    title: 'Practise integration questions',
    subject: 'Mathematics',
    slot: '16:45',
    completed: false,
  },
  {
    id: 'task-3',
    title: 'Revise electric fields',
    subject: 'Physics',
    slot: '17:30',
    completed: false,
  },
];

export const FOCUSFLOW_CARDS = [
  {
    subject: 'Computer Science',
    prompt: 'What is the purpose of a base case in recursion?',
    answer: 'It provides a stopping condition that prevents recursive calls from continuing indefinitely.',
  },
  {
    subject: 'Mathematics',
    prompt: 'What is the derivative of sin(x)?',
    answer: 'cos(x)',
  },
  {
    subject: 'Physics',
    prompt: 'What is the SI unit of electric potential difference?',
    answer: 'The volt (V).',
  },
];

export const DATALENS_DATASETS = [
  {
    id: 'sales',
    name: 'Sales',
    fileName: 'sales_data.csv',
    unit: '',
    metricLabel: 'Revenue',
    sampleQuestion: 'How does revenue change across the sample period?',
    sampleAnswer: 'The sample shows an overall upward trend across the selected periods.',
    rows: [
      { label: 'Jan', value: 42, secondary: 32 },
      { label: 'Feb', value: 55, secondary: 39 },
      { label: 'Mar', value: 48, secondary: 42 },
      { label: 'Apr', value: 68, secondary: 50 },
      { label: 'May', value: 74, secondary: 58 },
      { label: 'Jun', value: 86, secondary: 63 },
    ],
  },
  {
    id: 'wellbeing',
    name: 'Wellbeing',
    fileName: 'wellbeing_data.csv',
    unit: '%',
    metricLabel: 'Engagement',
    sampleQuestion: 'Which period has the highest engagement?',
    sampleAnswer: 'The sample data shows engagement increasing towards the end of the period.',
    rows: [
      { label: 'Mon', value: 52, secondary: 44 },
      { label: 'Tue', value: 61, secondary: 48 },
      { label: 'Wed', value: 58, secondary: 51 },
      { label: 'Thu', value: 72, secondary: 60 },
      { label: 'Fri', value: 81, secondary: 66 },
      { label: 'Sat', value: 88, secondary: 72 },
    ],
  },
];

// EXPERIENCE SECTION

export type ExperienceCategory =
  | 'All'
  | 'Programmes'
  | 'Hackathons'
  | 'Leadership';

export type ExperienceItem = {
  id: string;
  number: string;
  organisation: string;
  role: string;
  category: Exclude<ExperienceCategory, 'All'>;
  format: string;
  summary: string;
  highlights: string[];
};

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'google-ai-connect',
    number: '01',
    organisation: 'Google AI Connect',
    role: 'Selected Mentee',
    category: 'Programmes',
    format: 'Programme',
    summary: 'Participated in a technology and AI programme, exploring real-world applications of artificial intelligence and working with industry mentors.',
    highlights: [
      'Explored AI applications and emerging technologies',
      'Worked on collaborative technology projects',
      'Engaged with industry professionals',
    ],
  },
  {
    id: 'gsk-connectwell',
    number: '02',
    organisation: 'GSK ConnectWell',
    role: 'Hackathon Participant',
    category: 'Hackathons',
    format: 'Hackathon',
    summary: 'Collaborated on a youth wellbeing-focused technology project, exploring how data and digital solutions could support young people.',
    highlights: [
      'Contributed to a team-based project',
      'Explored youth wellbeing challenges',
      'Developed and presented ideas',
    ],
  },
  {
    id: 'ai-engineering',
    number: '03',
    organisation: 'AI & Engineering Society',
    role: 'President',
    category: 'Leadership',
    format: 'School',
    summary: 'Lead a student society exploring artificial intelligence, engineering and emerging technologies.',
    highlights: [
      'Organise sessions and activities',
      'Encourage student participation',
      'Explore practical technology projects',
    ],
  },
  {
    id: 'working-options',
    number: '04',
    organisation: 'Working Options',
    role: 'Programme Participant',
    category: 'Programmes',
    format: 'Industry experience',
    summary: 'Took part in technology-focused activities and workshops, gaining exposure to careers and applications in the technology sector.',
    highlights: [
      'Developed understanding of technology careers',
      'Participated in practical workshops',
      'Engaged with industry speakers',
    ],
  },
];


export type ProjectCategory = 'All' | 'Data & AI' | 'Web Apps';

export type ProjectItem = {
  id: string;
  category: Exclude<ProjectCategory, 'All'>;
  status: string;
  title: string;
  subtitle: string;
  mockupType: ProjectMockupType;
  description: string;
  features: string[];
  technologies: string[];
  githubUrl?: string;
  featured: boolean;
  caseStudy: {
    challenge: string;
    approach: string;
    learning: string;
  };
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'focusflow',
    category: 'Web Apps',
    status: 'In Development',
    title: 'FocusFlow',
    subtitle: 'Student Revision & Productivity Platform',
    mockupType: 'focusflow',
    description:
      'A revision platform designed to help students organise their workload, manage tasks and make revision more structured.',
    features: [
      'Task management and revision planning',
      'Interactive flashcards and notes',
      'Personalised revision timetable',
      'Progress tracking',
    ],
    technologies: ['Python', 'Flask', 'SQLite', 'HTML', 'CSS', 'JavaScript'],
    featured: true,
    caseStudy: {
      challenge:
        'Students can struggle to organise revision and manage competing academic priorities.',
      approach:
        'Developing a full-stack revision platform with task management, notes, flashcards and timetable features.',
      learning:
        'Developed practical experience with Flask, databases, application architecture and user-focused design.',
    },
  },
  {
    id: 'datalens',
    category: 'Data & AI',
    status: 'Built',
    title: 'DataLens',
    subtitle: 'Interactive Data Analytics Dashboard',
    mockupType: 'datalens',
    description:
      'An interactive analytics dashboard that allows users to explore CSV datasets and understand patterns through visualisations.',
    features: [
      'CSV data processing',
      'Interactive charts and visualisations',
      'Dataset exploration',
      'Data summaries',
    ],
    technologies: ['Python', 'Flask', 'Pandas', 'JavaScript', 'HTML', 'CSS'],
    githubUrl: 'https://github.com/enesa2009/DataLens',
    featured: true,
    caseStudy: {
      challenge:
        'Raw datasets can be difficult to interpret without clear visual representations.',
      approach:
        'Built an interactive dashboard to process CSV data and present information through charts and summaries.',
      learning:
        'Strengthened skills in data processing, visualisation and connecting frontend interfaces to Python applications.',
    },
  },
  {
    id: 'venue-valet',
    category: 'Web Apps',
    status: 'Project',
    title: 'Venue Valet',
    subtitle: 'Hospitality & Booking Experience',
    mockupType: 'venue-valet',
    description:
      'A web development project exploring a clear and responsive digital experience for hospitality and guest arrivals.',
    features: [
      'Responsive interface',
      'Booking-focused user experience',
      'Structured page layouts',
    ],
    technologies: ['HTML', 'CSS', 'JavaScript'],
    featured: false,
    caseStudy: {
      challenge:
        'Creating a clear digital experience for users navigating a hospitality service.',
      approach:
        'Explored responsive layouts and a straightforward interface for booking-related interactions.',
      learning:
        'Developed frontend design and responsive web development skills.',
    },
  },
  {
    id: 'agrismart-ai',
    category: 'Data & AI',
    status: 'Concept',
    title: 'AgriSmart AI',
    subtitle: 'AI & Sustainable Agriculture Concept',
    mockupType: 'agrismart',
    description:
      'An AI-driven agriculture concept exploring how data and intelligent recommendations could support more informed irrigation decisions.',
    features: [
      'Agricultural data visualisation',
      'Interactive monitoring interface',
      'AI recommendation concept',
    ],
    technologies: ['JavaScript', 'AI Concepts', 'Data Visualisation'],
    featured: false,
    caseStudy: {
      challenge:
        'Agricultural resource management involves decisions that can benefit from better access to data.',
      approach:
        'Explored an interactive concept showing how monitoring information could inform irrigation recommendations.',
      learning:
        'Explored the relationship between data, AI concepts and practical problem-solving.',
    },
  },
];

