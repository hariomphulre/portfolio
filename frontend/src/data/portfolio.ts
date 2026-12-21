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
  domains?: string[];
  status?: string;
  href?: string;
  sourceHref?: string;
  imageFolder?: string;
  titleBreakBefore?: string;
};

export function projectAnchor(name: string): string {
  return 'project-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function projectPath(name: string): string {
  return '/projects/' + projectAnchor(name).slice('project-'.length);
}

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
    'I’m a third-year Computer Engineering student\nfocused on backend engineering, distributed systems, system design\nand building scalable software that solves real problems.',
  about:
    'I enjoy working across the full lifecycle of a product: understanding the problem, designing the system, implementing it, and making it reliable in production. Outside project work, competitive programming keeps my problem-solving fundamentals sharp.',
  education: {
    institution: 'Dr. D. Y. Patil Institute of Technology',
    program: 'B.E. in Computer Engineering',
    location: 'Pune, India',
    status: 'Third year · Currently pursuing',
  },
  photoSrc: '/images/pfp.png',
};

export const navigation = [
  { label: 'About', href: '#about' },
  { label: 'Resume', href: '/files/HariomPhulre_Resume.pdf' },
  { label: 'Coding Profiles', href: '#coding-profiles' },
  { label: 'Projects', href: '#work' },
  { label: 'Hackathons', href: '#hackathons' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export const projects: Project[] = [
  {
    name: 'Signal-X',
    eyebrow: 'Traffic intelligence',
    domains: ['Machine Learning', 'Live Streaming', 'Algorithm'],
    description: 'Computer vision for traffic monitoring, violation detection, and priority routing for emergency vehicles.',
    tags: ['Next.js', 'React.js', 'TypeScript', 'Docker', 'HLS', 'FFmpeg', 'Nginx', 'VPS', 'AWS S3', 'Computer Vision', 'YOLOv11', 'OCR', 'Redis', 'PostgreSQL', 'GitHub Actions'],
    href: 'https://signal-x.hariomphulre.tech',
    sourceHref: 'https://github.com/hariomphulre/signal-x',
  },
  {
    name: 'NeuroBloom',
    eyebrow: 'Education technology',
    domains: ['AI', 'Machine Learning'],
    description: 'A learning assessment platform for children, with reports and personalized learning paths.',
    tags: ['Flask', 'React.js', 'Python', 'Docker', 'PostgreSQL', 'Face Recognition', 'Cloudinary'],
    href: 'https://neuro-bloom-pi.vercel.app/',
    sourceHref: 'https://github.com/hariomphulre/Neurobloom',
  },
  {
    name: 'Farmmate',
    eyebrow: 'Agriculture technology',
    domains: ['AI', 'Machine Learning', 'Satellite Imagery', 'Cloud', 'IoT'],
    description: 'Climate and farm analytics, crop disease detection, and tools for agricultural collaboration.',
    tags: ['Node.js', 'React.js', 'JavaScript', 'Docker', 'PostgreSQL', 'VPS', 'Nginx', 'Google Earth Engine', 'Google Cloud', 'Firebase', 'YOLOv11', 'GitHub Actions', 'Raspberry Pi'],
    href: 'https://farmmate.hariomphulre.tech',
    sourceHref: 'https://github.com/hariomphulre/Farmmate',
  },
  {
    name: 'Community Waste Management',
    eyebrow: 'Civic technology',
    description: 'A platform for citizen participation and streamlined waste collection.',
    tags: ['Web platform', 'Civic technology'],
    sourceHref: 'https://github.com/hariomphulre/community-waste-management',
  },
  {
    name: 'Escrow Based Transaction System',
    titleBreakBefore: 'Transaction',
    domains: ['Blockchain'],
    imageFolder: 'escro',
    eyebrow: 'Blockchain',
    description: 'An escrow transaction project built around Algorand smart contracts.',
    tags: ['Node.js', 'React.js', 'TypeScript', 'MongoDB', 'Smart Contracts', 'Algorand', 'Pera Wallet'],
    sourceHref: 'https://github.com/hariomphulre/Escrow-Based-Transcation-System',
  },
  {
    name: 'Misinformation & Threat Detection',
    eyebrow: 'Information analysis',
    description: 'A project exploring misinformation and threat detection.',
    tags: ['Information analysis'],
    sourceHref: 'https://github.com/hariomphulre/Misinfo-and-Threat-Detection-System',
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
    tooltip: 'checkout my softwares',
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
    tooltip: 'my first coding platform',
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
