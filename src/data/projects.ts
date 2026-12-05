export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  year: string;
  packageName?: string;
  version?: string;
  tagline: string;
  description: string;
  technologies: string[];
  features: string[];
  npmUrl?: string;
  accentColor: string;
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'strapi-plugin-recycle-bin',
    name: 'Strapi Plugin Recycle Bin',
    role: 'Creator and Maintainer',
    year: '2026',
    packageName: 'strapi-plugin-recycle-bin',
    version: 'v1.0.4',
    tagline: 'Soft-Delete & Editorial Recovery for Strapi 5',
    description:
      'An open-source Strapi 5 plugin that safely intercepts content deletions and provides a soft-delete recycle bin, protecting editorial workflows from accidental permanent content removal.',
    technologies: ['Strapi 5', 'TypeScript', 'Node.js', 'REST API', 'npm'],
    features: [
      'Soft-delete functionality',
      'Safe content deletion interception',
      'Recycle bin functionality',
      'Strapi 5 integration',
      'Published npm package',
    ],
    npmUrl: 'https://www.npmjs.com/package/strapi-plugin-recycle-bin',
    accentColor: '#3C5F7B',
  },
  {
    id: 'sanity-school-app',
    name: 'Sanity School App',
    role: 'Developer',
    year: '2026',
    tagline: 'Full-Stack School Management & Admissions Platform',
    description:
      'A comprehensive school management platform built using Next.js and Sanity CMS, featuring structured content management, secure authentication, parent dashboards, and admission workflows.',
    technologies: ['Next.js', 'Sanity CMS', 'PostgreSQL'],
    features: [
      'Dynamic homepage and admissions pages',
      'Structured content modeling with Sanity',
      'Secure authentication',
      'Parent dashboard',
      'Admission enquiry workflows',
      'PostgreSQL integration',
      'Document submission & admission status tracking',
      'Role-based content management',
      'Responsive and SEO-friendly UI',
    ],
    accentColor: '#446652',
  },
];
