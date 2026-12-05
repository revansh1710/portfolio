export interface SkillCategory {
  category: string;
  items: string[];
}

export const SKILLS_DATA: SkillCategory[] = [
  {
    category: 'Programming Languages',
    items: ['JavaScript', 'TypeScript'],
  },
  {
    category: 'Frontend',
    items: ['Angular', 'React.js', 'Next.js', 'Vue.js'],
  },
  {
    category: 'Backend & APIs',
    items: ['Node.js', 'Express.js', 'RESTful APIs'],
  },
  {
    category: 'Databases',
    items: ['MongoDB', 'PostgreSQL', 'Oracle SQL'],
  },
  {
    category: 'CMS & Headless CMS',
    items: ['Strapi', 'Sanity.io'],
  },
  {
    category: 'Tools & Platforms',
    items: ['Git', 'GitHub', 'Postman', 'npm', 'Jira', 'Docker'],
  },
  {
    category: 'Methodologies',
    items: ['Agile', 'Scrum', 'Technical Writing', 'Documentation'],
  },
];
