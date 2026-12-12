// ─────────────────────────────────────────────────────────────
//  Portfolio data for Abdulbosit Alijonov
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: 'Abdulbosit Alijonov',
  handle: 'ALIJONOV',
  role: 'Backend Developer',
  roleLine: 'AI ENGINEER · BACKEND DEVELOPER',
  intro: 'I build and deploy reliable backend systems with Python and Go — REST APIs, business logic, and products shipped from scratch.',
  tagline: 'From requirements to production, reliably.',
  availability: 'Open to new opportunities',
  email: 'me@alijonov.uz',
  location: 'Fergana, Uzbekistan',
  resume: '/resume.pdf',
  socials: [
    { label: 'GitHub', href: 'https://github.com/AlijonovUz' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/alijonovuz' },
    { label: 'Telegram', href: 'https://t.me/AlijonovUz' },
  ],
} as const

export const STATS = [
  { value: '7+', unit: 'SYSTEMS', label: 'ERP, internal tools & standalone products' },
  { value: '2', unit: 'CORE LANGUAGES', label: 'Python & Go, used in production' },
  { value: '100%', unit: 'OWNERSHIP', label: 'from the first spec to deployment' },
] as const

export const SERVICES = [
  {
    word: 'APIs & Logic',
    line: 'Clean REST APIs and business logic that stay readable as they grow.',
    tags: ['Python', 'Go', 'REST API'],
    theme: 'light',
  },
  {
    word: 'Business Flows',
    line: 'Specs turned into automated workflows, states, and rules.',
    tags: ['Business Logic', 'Automation', 'PostgreSQL'],
    theme: 'violet',
  },
  {
    word: 'Auth & Roles',
    line: 'Sign-in, roles, and permissions that keep data in the right hands.',
    tags: ['Auth', 'RBAC', 'Security'],
    theme: 'light',
  },
  {
    word: 'Data & Queues',
    line: 'Solid schemas, smart caching, and background jobs that never drop work.',
    tags: ['PostgreSQL', 'Redis', 'Celery'],
    theme: 'violet',
  },
  {
    word: 'LLM Integration',
    line: 'Local LLMs with Ollama, custom Modelfiles, and RAG over your own data.',
    tags: ['Ollama', 'RAG', 'Llama 3'],
    theme: 'light',
  },
  {
    word: 'Deploy & Ops',
    line: 'Dockerized services, CI/CD pipelines, and production-ready servers.',
    tags: ['Docker', 'Nginx', 'Linux'],
    theme: 'violet',
  },
] as const

export const PROCESS = [
  { label: 'Analyze', text: 'Turn vague requirements and edge cases into clear, written rules.' },
  { label: 'Model', text: 'Design data, states, permissions, and API contracts before writing code.' },
  { label: 'Build', text: 'Write clean, modular services and the workflows that run the business.' },
  { label: 'Deploy', text: 'Containerize, automate delivery with CI/CD, and ship to production.' },
] as const

export const STACK = [
  'Python',
  'Go',
  'Django',
  'DRF',
  'FastAPI',
  'PostgreSQL',
  'Redis',
  'Docker',
  'Git',
  'GitHub Actions',
  'REST API',
  'Linux',
  'Ollama',
] as const

/** About statement — `mark` gets the hand-drawn underline. */
export const ABOUT = {
  before: 'I build ',
  mark: 'reliable backends',
  after: ' — from the first spec to production.',
} as const

export const EXPERIENCE = [
  {
    role: 'Backend Developer',
    company: 'Raqamli Nazorat',
    period: 'Apr 2026 – Present',
    points: [
      'Develop and maintain scalable digital monitoring and internal ERP systems using optimized code',
      'Design business logic, data models, and backend workflows from technical specifications',
      'Troubleshoot complex issues and collaborate in an Agile/Scrum team for timely delivery',
    ],
  },
  {
    role: 'Backend Mentor',
    company: "Najot Ta'lim",
    period: 'Nov 2025 – Aug 2026',
    points: [
      'Provided practical guidance and mentorship to students in Python backend development',
      'Reviewed assignments and analyzed code to strengthen coding standards and architecture habits',
      'Helped students build independent problem-solving and hands-on development skills',
    ],
  },
  {
    role: 'Freelance Developer',
    company: 'Independent / Client Projects',
    period: '2021 – 2025',
    points: [
      'Designed, built, and deployed custom backend services, Telegram bots, and standalone products (Authly, Meetly, Fragmently)',
      'Managed projects independently from initial requirements and business logic to production deployment',
    ],
  },
] as const

export const EDUCATION = [
  {
    degree: 'Backend Python (Standard)',
    school: "Najot Ta'lim",
    period: '2024 – 2025',
  },
] as const

export const SKILLS = [
  { category: 'Backend & Frameworks', items: ['Python', 'Django', 'DRF', 'FastAPI', 'Go', 'PHP', 'Laravel', 'C#', '.NET'] },
  { category: 'Databases & Queues', items: ['PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'Celery'] },
  { category: 'DevOps & Infrastructure', items: ['Linux', 'Nginx', 'Docker', 'Docker Compose', 'GitHub Actions', 'Git'] },
  { category: 'AI & LLM', items: ['Ollama', 'Llama 3', 'Gemma', 'RAG', 'Embeddings', 'Modelfile'] },
  { category: 'Realtime & Web', items: ['WebSockets', 'JavaScript', 'HTML', 'CSS', 'TailwindCSS', 'Bootstrap'] },
] as const

export const LANGUAGES = [
  { lang: 'Uzbek', level: 'Native' },
  { lang: 'English', level: 'A2' },
  { lang: 'Russian', level: 'A2' },
] as const

export const NAV = [
  { label: 'About', target: '#about' },
  { label: 'Services', target: '#services' },
  { label: 'Works', target: '#works' },
  { label: 'Contact', target: '#contact' },
] as const