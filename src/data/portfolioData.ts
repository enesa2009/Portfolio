
export const SKILL_GROUPS = [
  {
    id: 'programming',
    title: 'Programming & Development',
    caption: 'Languages and frameworks used to build applications and interactive experiences.',
    items: [
      'Python',
      'Java',
      'JavaScript',
      'HTML',
      'CSS',
      'Flask',
    ],
  },
  {
    id: 'data',
    title: 'Data & Technology',
    caption: 'Tools and technologies for data processing, application development and version control.',
    items: [
      'Pandas',
      'NumPy',
      'SQLite',
      'SQLAlchemy',
      'GitHub',
      'VS Code',
    ],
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
    description:
      'Building responsive websites and digital experiences with modern web technologies.',
    deliverables: [
      'Responsive layouts',
      'Interactive components',
      'Frontend development',
    ],
  },
  {
    id: 'application-development',
    number: '02',
    spanWide: false,
    title: 'Application Development',
    description:
      'Creating practical applications that solve problems through thoughtful design and programming.',
    deliverables: [
      'Python applications',
      'Database integration',
      'User-focused features',
    ],
  },
  {
    id: 'data-ai',
    number: '03',
    spanWide: true,
    title: 'Data & AI Projects',
    description:
      'Exploring how data, automation and artificial intelligence can be used to develop useful solutions.',
    deliverables: [
      'Data analysis',
      'AI prototypes',
      'Problem-solving tools',
    ],
  },
];

export const STUDIO_PROCESS = [
  {
    number: '01',
    timeframe: 'Step 1',
    title: 'Understand',
    description:
      'Start by understanding the problem, the intended audience and what the project needs to achieve.',
  },
  {
    number: '02',
    timeframe: 'Step 2',
    title: 'Design & Build',
    description:
      'Plan the approach, develop the core features and turn the idea into a working prototype.',
  },
  {
    number: '03',
    timeframe: 'Step 3',
    title: 'Test & Refine',
    description:
      'Review the result, test functionality and make improvements based on feedback.',
  },
];

export const STUDIO_PROOF = [
  {
    id: 'focusflow',
    label: 'Personal project',
    title: 'FocusFlow',
    summary:
      'A Python and Flask revision platform designed to help students organise tasks, notes and revision.',
  },
  {
    id: 'google-ai',
    label: 'AI experience',
    title: 'Google AI Connect',
    summary:
      'Explored practical applications of artificial intelligence through collaborative projects and workshops.',
  },
  {
    id: 'gsk',
    label: 'Hackathon',
    title: 'GSK ConnectWell',
    summary:
      'Collaborated on a youth wellbeing-focused project, exploring how technology and data could support users.',
  },
];
