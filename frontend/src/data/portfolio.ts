import type { BrandIconName } from '../components/BrandIcon';

export type ProfileLink = {
  label: string;
  href: string;
  handle?: string;
  icon?: string;
};

export type OrbitAction = {
  id: string;
  label: string;
  tooltip: string;
  icon: BrandIconName;
  brandColor: string;
  href?: string;
  external?: boolean;
};

export type Project = {
  name: string;
  eyebrow: string;
  description: string;
  tags: string[];
  status?: string;
  href?: string;
  sourceHref?: string;
};

export type Achievement = {
  title: string;
  detail: string;
  year?: string;
};

export const profile = {
  name: 'Hariom Phulre',
  initials: 'HP',
  role: 'Software Engineer · Competitive Programmer',
  degree: 'B.E. in Computer Engineering',
  intro: 'I build practical software, design reliable systems, and enjoy solving hard problems.',
  summary:
    'I’m a third-year Computer Engineering student focused on backend engineering, distributed systems, and building software that solves real problems.',
  about:
    'I enjoy working across the full lifecycle of a product: understanding the problem, designing the system, implementing it, and making it reliable in production. Outside project work, competitive programming keeps my problem-solving fundamentals sharp.',
  education: {
    institution: 'Dr. D. Y. Patil Institute of Technology',
    program: 'B.E. in Computer Engineering',
    location: 'Pune, India',
    status: 'Third year · Currently pursuing',
  },
  // Add your own compressed square portrait at public/images/profile.webp and
  // set this value to '/images/profile.webp'. The reference portrait is not used.
  photoSrc: '',
};

export const navigation = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#work' },
  { label: 'Expertise', href: '#focus' },
  { label: 'Education', href: '#education' },
  { label: 'Recognition', href: '#achievements' },
  { label: 'Contact', href: '#contact' },
];

export const projects: Project[] = [
  {
    name: 'Signal-X',
    eyebrow: 'Smart traffic · Surveillance · Emergency response',
    description:
      'A traffic intelligence platform that combines computer-vision monitoring, violation detection, live traffic analytics, and priority routing for emergency vehicles.',
    tags: ['Next.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Docker', 'YOLO', 'FastAPI'],
    status: 'Active development',
    href: 'https://signal-x.hariomphulre.tech',
    sourceHref: 'https://github.com/hariomphulre/signal-x',
  },
];

export const achievements: Achievement[] = [
  {
    title: '2nd Rank — Code Relay, ANANTYA 2026',
    detail: 'Placed second in the competitive programming event at PCCOE.',
    year: '2026',
  },
  {
    title: 'Domain Master — Morpheus Hackathon',
    detail: 'Recognised as Domain Master at the Morpheus Hackathon, SIT.',
  },
  {
    title: 'Competitive Programming Co-Lead — GDG-DIT',
    detail: 'Help organise competitive programming activities and support peer learning.',
  },
  {
    title: 'Problem Setter — HACK A BIT',
    detail: 'Contribute DSA problems for coding practice and events.',
  },
];

export const profileLinks: ProfileLink[] = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/hariom-phulre/',
    handle: 'hariom-phulre',
    icon: 'in',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/hariomphulre',
    handle: '@hariomphulre',
    icon: 'gh',
  },
  {
    label: 'LeetCode',
    href: 'https://leetcode.com/u/Hariom_Phulre/',
    handle: 'Hariom_Phulre',
    icon: 'lc',
  },
  {
    label: 'Codeforces',
    href: 'https://codeforces.com/profile/HariomPhulre',
    handle: 'HariomPhulre',
    icon: 'cf',
  },
  {
    label: 'CodeChef',
    href: 'https://www.codechef.com/users/hariom_phulre',
    handle: 'hariom_phulre',
    icon: 'cc',
  },
  {
    label: 'HackerRank',
    href: 'https://www.hackerrank.com/profile/hariomphulre',
    handle: 'hariomphulre',
    icon: 'hr',
  },
];

// Contact actions are configured with your supplied phone number and resume PDF.
export const contactDetails = {
  email: 'hariiomphullre@gmail.com',
  phoneNumber: '+917987164810',
  resumeHref: '/files/HariomPhulre_Resume.pdf',
};

const phoneDigits = contactDetails.phoneNumber.replace(/\D/g, '');

export const orbitActions: OrbitAction[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    tooltip: 'my professional network',
    icon: 'linkedin',
    brandColor: '#0A66C2',
    href: profileLinks[0].href,
    external: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    tooltip: 'my software',
    icon: 'github',
    brandColor: '#181717',
    href: profileLinks[1].href,
    external: true,
  },
  {
    id: 'leetcode',
    label: 'LeetCode',
    tooltip: 'my solutions',
    icon: 'leetcode',
    brandColor: '#FFA116',
    href: profileLinks[2].href,
    external: true,
  },
  {
    id: 'codeforces',
    label: 'Codeforces',
    tooltip: 'my contest profile',
    icon: 'codeforces',
    brandColor: '#1F8ACB',
    href: profileLinks[3].href,
    external: true,
  },
  {
    id: 'codechef',
    label: 'CodeChef',
    tooltip: 'my coding profile',
    icon: 'codechef',
    brandColor: '#5B4638',
    href: profileLinks[4].href,
    external: true,
  },
  {
    id: 'hackerrank',
    label: 'HackerRank',
    tooltip: 'my skills and certificates',
    icon: 'hackerrank',
    brandColor: '#00EA64',
    href: profileLinks[5].href,
    external: true,
  },
  {
    id: 'mail',
    label: 'Email',
    tooltip: 'send me an email',
    icon: 'mail',
    brandColor: '#D14836',
    href: `mailto:${contactDetails.email}`,
  },
  {
    id: 'resume',
    label: 'Resume',
    tooltip: contactDetails.resumeHref ? 'view my resume' : 'add your resume PDF to enable',
    icon: 'resume',
    brandColor: '#687386',
    href: contactDetails.resumeHref || undefined,
  },
  {
    id: 'phone',
    label: 'Call',
    tooltip: phoneDigits ? 'call me' : 'add your phone number to enable',
    icon: 'phone',
    brandColor: '#16A34A',
    href: phoneDigits ? `tel:${contactDetails.phoneNumber}` : undefined,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    tooltip: phoneDigits ? 'message me on WhatsApp' : 'add your phone number to enable',
    icon: 'whatsapp',
    brandColor: '#25D366',
    href: phoneDigits ? `https://wa.me/${phoneDigits}` : undefined,
    external: true,
  },
];


export const focusAreas = [
  {
    number: '01',
    title: 'Backend engineering',
    detail: 'Building APIs and services with clear boundaries, reliable data flows, and maintainable code.',
  },
  {
    number: '02',
    title: 'Distributed systems',
    detail: 'Thinking about performance, caching, concurrency, deployment, and how services behave together.',
  },
  {
    number: '03',
    title: 'Algorithms & problem solving',
    detail: 'Using data structures, algorithmic thinking, and careful trade-offs to solve challenging problems.',
  },
];
