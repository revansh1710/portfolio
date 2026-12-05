export interface ProfileData {
  name: string;
  initials: string;
  title: string;
  intro: string;
  email: string;
  github: string;
  linkedin: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  cgpa: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issued: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  topic: string;
}

export interface InterestItem {
  id: string;
  label: string;
  icon: string;
  note: string;
}

export const PROFILE_DATA: ProfileData = {
  name: 'Kaushik Biradar Patil',
  initials: 'KBP',
  title: 'Software Engineer | Full-Stack Developer',
  intro:
    "I'm Kaushik Biradar Patil, a Software Engineer passionate about building scalable web applications, creating intuitive user experiences, and developing reliable backend systems. I enjoy solving complex engineering problems, optimizing performance, and building useful developer tools.",
  email: 'kaushikpatil1710@gmail.com',
  github: 'https://github.com/kaushikpatil1710',
  linkedin: 'https://linkedin.com/in/kaushik-patil-03903a243',
};

export const EDUCATION_DATA: EducationItem[] = [
  {
    id: 'ngit',
    degree: 'Bachelor of Engineering in Information Technology',
    institution: 'Neil Gogte Institute of Technology, Hyderabad',
    period: 'August 2019 – July 2023',
    cgpa: '6.57 / 10.00',
  },
];

export const CERTIFICATIONS_DATA: CertificationItem[] = [
  {
    id: 'oracle-db',
    title: 'Oracle Databases for Developers: Foundations',
    issuer: 'Oracle',
    issued: 'June 2024',
  },
  {
    id: 'vue-3',
    title: 'Vue.js 3 Essential Training',
    issuer: 'LinkedIn Learning',
    issued: 'July 20, 2025',
  },
];

export const ARTICLES_DATA: ArticleItem[] = [
  {
    id: 'art-1',
    title: 'AI: A Child in the Digital Age: Shaping Its Future with Data and Ethics',
    topic: 'AI & Ethics',
  },
  {
    id: 'art-2',
    title: 'What If We Lived Life Like Node.js?',
    topic: 'Engineering Metaphor',
  },
  {
    id: 'art-3',
    title: 'The Case for Stress-Free Productivity',
    topic: 'Productivity',
  },
  {
    id: 'art-4',
    title: 'Even with Less, We Went Farther',
    topic: 'Minimalism & Craft',
  },
];

export const INTERESTS_DATA: InterestItem[] = [
  {
    id: 'football',
    label: 'Football',
    icon: 'sports_soccer',
    note: 'Weekend pitch & tactical play',
  },
  {
    id: 'chess',
    label: 'Chess',
    icon: 'chess',
    note: 'Pattern recognition & endgames',
  },
  {
    id: 'travel',
    label: 'Travel',
    icon: 'flight_takeoff',
    note: 'New cities & local transit',
  },
  {
    id: 'anime',
    label: 'Anime',
    icon: 'movie',
    note: 'Storytelling & visual direction',
  },
  {
    id: 'minimalism',
    label: 'Minimalism & Performance in Tech',
    icon: 'speed',
    note: 'Fast, uncluttered software',
  },
];
