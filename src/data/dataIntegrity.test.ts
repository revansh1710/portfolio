import { describe, expect, it } from 'vitest';
import { EXPERIENCE_DATA } from './experience';
import { BLUE_LINE_STATIONS, RED_LINE_STATIONS } from './journey';
import { PROFILE_DATA } from './profile';
import { PROJECTS_DATA } from './projects';
import { SKILLS_DATA } from './skills';

describe('Portfolio Data Integrity', () => {
  it('contains Kaushik Biradar Patil profile details', () => {
    expect(PROFILE_DATA.name).toBe('Kaushik Biradar Patil');
    expect(PROFILE_DATA.title).toBe('Software Engineer | Full-Stack Developer');
    expect(PROFILE_DATA.email).toBe('kaushikpatil1710@gmail.com');
  });

  it('contains authentic projects and experience', () => {
    expect(PROJECTS_DATA.map((p) => p.id)).toEqual([
      'strapi-plugin-recycle-bin',
      'sanity-school-app',
    ]);
    expect(EXPERIENCE_DATA.length).toBe(3);
    expect(SKILLS_DATA.length).toBe(7);
  });

  it('follows the exact Hyderabad Metro Red & Blue Line interchange route', () => {
    expect(RED_LINE_STATIONS[0]).toBe('Gandhi Bhavan');
    expect(RED_LINE_STATIONS[RED_LINE_STATIONS.length - 1]).toBe('Ameerpet');
    expect(BLUE_LINE_STATIONS[0]).toBe('Ameerpet');
    expect(BLUE_LINE_STATIONS[BLUE_LINE_STATIONS.length - 1]).toBe('Raidurg');
  });
});
