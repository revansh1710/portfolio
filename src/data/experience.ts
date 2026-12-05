export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  locationOrMode: string;
  environmentTitle: string;
  environmentSubtitle: string;
  highlights: string[];
  tags: string[];
}

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    id: 'gigasolv',
    role: 'Software Engineer',
    company: 'Gigasolv Consulting Private Limited',
    period: 'February 2025 – Present',
    locationOrMode: 'Remote',
    environmentTitle: 'Remote Engineering · High-Traffic Live Platform',
    environmentSubtitle: 'Angular Frontend · Strapi Headless CMS · Production Monitoring',
    highlights: [
      'Developed and optimized key frontend features using Angular for a high-traffic national election coverage platform.',
      'Resolved critical, time-sensitive bugs, ensuring 100% platform uptime for millions of concurrent live viewers.',
      'Architected and customized headless CMS content models, schemas, and REST APIs using Strapi.',
      'Streamlined content publishing workflows and accelerated editorial team efficiency by 25%.',
      'Developed custom Strapi plugins and automation scripts, reducing content management overhead by 30%.',
      'Collaborated with cross-functional Agile teams using Scrum methodologies.',
    ],
    tags: ['Angular', 'Strapi', 'REST APIs', 'Custom Plugins', 'Scrum'],
  },
  {
    id: 'srikari-ase',
    role: 'Associate Software Engineer',
    company: 'Srikari Impetus Solutions Private Limited',
    period: 'September 2023 – May 2024',
    locationOrMode: 'Hyderabad, Telangana',
    environmentTitle: 'Frontend Optimization & Client Collaboration',
    environmentSubtitle: 'Good Clap Platform · Angular Refactoring',
    highlights: [
      'Refactored and optimized the Angular frontend codebase of the Good Clap platform.',
      'Improved page load performance by 20%.',
      'Enhanced application responsiveness.',
      'Worked directly with clients and stakeholders.',
      'Translated business requirements into technical specifications and functional web features.',
    ],
    tags: ['Angular', 'Performance Optimization', 'Stakeholder Collaboration'],
  },
  {
    id: 'srikari-intern',
    role: 'Software Engineer Intern',
    company: 'Srikari Impetus Solutions Private Limited',
    period: 'October 2022 – August 2023',
    locationOrMode: 'Hyderabad, Telangana',
    environmentTitle: 'Backend Services & Technical Documentation',
    environmentSubtitle: 'Node.js & Express APIs · Waterboard Project & RCI',
    highlights: [
      'Designed and implemented backend services and REST APIs using Node.js and Express.',
      'Maintained database integrity and efficient query performance.',
      'Collaborated with senior engineers to troubleshoot system bottlenecks.',
      'Authored technical documentation for the Waterboard Project.',
      'Worked with technical representatives at Research Centre Imarat (RCI) to understand software requirements and product needs.',
    ],
    tags: ['Node.js', 'Express.js', 'REST APIs', 'Databases', 'Technical Writing'],
  },
];
