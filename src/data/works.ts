export type Category = 'Backend & APIs' | 'Auth & Identity' | 'Web & Tools'

export type Work = {
  slug: string
  title: string
  category: Category
  year?: string
  tagline: string
  summary: string
  role?: string
  duration?: string
  stack: string[]
  image: string
  gallery?: { src: string; alt: string }[]
  links: { live?: string; repo?: string }
  challenge?: string
  /** What the product does — rendered as a numbered list */
  features?: string[]
  results?: { value: string; label: string }[]
}

export const CATEGORIES: ('All' | Category)[] = [
  'All',
  'Backend & APIs',
  'Auth & Identity',
  'Web & Tools',
]

export const WORKS: Work[] = [
  {
    slug: 'meetly',
    title: 'Meetly',
    category: 'Backend & APIs',
    tagline: 'Online meetings, attendance tracking, and analytics backend.',
    summary:
      'Platform and backend services for online meetings, participant attendance tracking, and session analytics built and deployed end to end.',
    role: 'Backend Developer',
    stack: ['Python', 'PostgreSQL', 'Redis', 'Docker'],
    image: '/img/meetly.webp',
    links: { live: 'https://meetly.uz' },
  },
  {
    slug: 'authly',
    title: 'Authly',
    category: 'Auth & Identity',
    tagline: 'Unified authentication, user profiles, and access control.',
    summary:
      'Centralized authentication and identity service handling user accounts, verification flows, and role-based access control.',
    role: 'Backend Developer',
    stack: ['Python', 'PostgreSQL', 'Redis', 'Docker'],
    image: '/img/authly.webp',
    links: { live: 'https://authly.uz' },
  },
  {
    slug: 'fragmently',
    title: 'Fragmently',
    category: 'Web & Tools',
    tagline: 'Standalone web and backend product built from scratch.',
    summary:
      'Independent product developed, hardened, and deployed to production with custom backend logic and server setup.',
    role: 'Backend Developer',
    stack: ['Python', 'PostgreSQL', 'Nginx', 'Docker'],
    image: '/img/fragmently.webp',
    links: { repo: 'https://github.com/AlijonovUz' },
  },
  {
    slug: 'github-systems',
    title: 'Backend & Bot Repositories',
    category: 'Backend & APIs',
    tagline: 'Custom Telegram bots, APIs, and experimental services.',
    summary:
      'Collection of backend services, Telegram bots, and practice/production repositories including Go and Python implementations.',
    role: 'Backend Developer',
    stack: ['Python', 'Go', 'PostgreSQL', 'Docker'],
    image: '/img/github-projects.webp',
    links: { repo: 'https://github.com/AlijonovUz' },
  },
]

export const bySlug = (slug?: string) => WORKS.find((w) => w.slug === slug)