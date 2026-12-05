export type JourneyStage =
  | 'INTRO'
  | 'APARTMENT_EXPLORE'
  | 'WFH_HALLWAY'
  | 'WFO_STREET'
  | 'WFO_METRO_CONCOURSE'
  | 'WFO_METRO_PLATFORM'
  | 'WFO_AMEERPET_INTERCHANGE'
  | 'WFO_BLUE_LINE'
  | 'WFO_BIKE_BOOKING'
  | 'WFO_BIKE_RIDE'
  | 'WFO_OFFICE_LOBBY'
  | 'WFO_OFFICE_WORKSPACE'
  | 'PORTFOLIO';

export type WorkMode = 'NONE' | 'WFH' | 'WFO';

export type PortfolioTab =
  | 'profile'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'education'
  | 'writing'
  | 'interests'
  | 'contact';

export interface StageMetadata {
  time: string;
  location: string;
  objective: string;
  progress: number;
}

export const STAGE_METADATA: Record<JourneyStage, StageMetadata> = {
  INTRO: {
    time: '08:15 AM',
    location: 'Chudi Bazar · Home',
    objective: 'Wake up and start your day',
    progress: 5,
  },
  APARTMENT_EXPLORE: {
    time: '08:20 AM',
    location: 'Chudi Bazar · Apartment',
    objective: 'Explore the room or choose WFH / WFO',
    progress: 12,
  },
  WFH_HALLWAY: {
    time: '08:30 AM',
    location: 'Home Studio',
    objective: 'Unlock the door and sit at your workstation',
    progress: 65,
  },
  WFO_STREET: {
    time: '08:35 AM',
    location: 'Chudi Bazar → Begum Bazar Chatri',
    objective: 'Walk past Begum Bazar Chatri to Gandhi Bhavan Metro',
    progress: 22,
  },
  WFO_METRO_CONCOURSE: {
    time: '08:48 AM',
    location: 'Gandhi Bhavan Metro · Concourse',
    objective: 'Buy a ticket, tap at the gate & head to Red Line',
    progress: 34,
  },
  WFO_METRO_PLATFORM: {
    time: '08:55 AM',
    location: 'Red Line · Towards Miyapur',
    objective: 'Ride Red Line from Gandhi Bhavan to Ameerpet',
    progress: 48,
  },
  WFO_AMEERPET_INTERCHANGE: {
    time: '09:12 AM',
    location: 'Ameerpet Interchange',
    objective: 'Follow Blue Line signs towards Raidurg',
    progress: 58,
  },
  WFO_BLUE_LINE: {
    time: '09:18 AM',
    location: 'Blue Line · Towards Raidurg',
    objective: 'Ride Blue Line from Ameerpet to Raidurg',
    progress: 70,
  },
  WFO_BIKE_BOOKING: {
    time: '09:36 AM',
    location: 'Raidurg Metro Station · Exit',
    objective: 'Book a bike ride to Office and mount the bike',
    progress: 78,
  },
  WFO_BIKE_RIDE: {
    time: '09:40 AM',
    location: 'Raidurg → Office',
    objective: 'Ride to Office through HITEC urban corridor',
    progress: 86,
  },
  WFO_OFFICE_LOBBY: {
    time: '09:48 AM',
    location: 'Office Building · Lobby',
    objective: 'Take the elevator to Floor 12',
    progress: 92,
  },
  WFO_OFFICE_WORKSPACE: {
    time: '09:52 AM',
    location: 'Floor 12 · Engineering Pod',
    objective: 'Enter the workspace and open your laptop',
    progress: 96,
  },
  PORTFOLIO: {
    time: '09:55 AM',
    location: 'Developer Workstation',
    objective: 'Interact with laptop, monitor, books, wall, phone & desk items',
    progress: 100,
  },
};

export const RED_LINE_STATIONS = [
  'Gandhi Bhavan',
  'Nampally',
  'Assembly',
  'Lakdikapul',
  'Khairatabad',
  'Irrum Manzil',
  'Punjagutta',
  'Ameerpet',
] as const;

export const BLUE_LINE_STATIONS = [
  'Ameerpet',
  'Madhura Nagar',
  'Yousufguda',
  'Road No. 5 Jubilee Hills',
  'Jubilee Hills Check Post',
  'Peddamma Gudi',
  'Madhapur',
  'Durgam Cheruvu',
  'HITEC City',
  'Raidurg',
] as const;

/**
 * Valid stage transitions to prevent skipping required interactions or entering invalid states.
 */
export const VALID_TRANSITIONS: Record<JourneyStage, JourneyStage[]> = {
  INTRO: ['APARTMENT_EXPLORE'],
  APARTMENT_EXPLORE: ['WFH_HALLWAY', 'WFO_STREET'],
  WFH_HALLWAY: ['PORTFOLIO', 'APARTMENT_EXPLORE', 'WFO_STREET'],
  WFO_STREET: ['WFO_METRO_CONCOURSE', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  WFO_METRO_CONCOURSE: ['WFO_METRO_PLATFORM', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  WFO_METRO_PLATFORM: ['WFO_AMEERPET_INTERCHANGE', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  WFO_AMEERPET_INTERCHANGE: ['WFO_BLUE_LINE', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  WFO_BLUE_LINE: ['WFO_BIKE_BOOKING', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  WFO_BIKE_BOOKING: ['WFO_BIKE_RIDE', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  WFO_BIKE_RIDE: ['WFO_OFFICE_LOBBY', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  WFO_OFFICE_LOBBY: ['WFO_OFFICE_WORKSPACE', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  WFO_OFFICE_WORKSPACE: ['PORTFOLIO', 'APARTMENT_EXPLORE', 'WFH_HALLWAY'],
  PORTFOLIO: ['APARTMENT_EXPLORE', 'WFH_HALLWAY', 'WFO_STREET'],
};
