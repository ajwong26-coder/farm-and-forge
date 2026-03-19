export type RotationGroup = "A" | "B" | "C";
export type Activity = "tennis" | "building_x" | "education";
export type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday";

export interface CoachNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Athlete {
  id: string;
  firstName: string;
  lastName: string;
  rotationGroup: RotationGroup;
  courtAssignment: number;
  notes: CoachNote[];
}

export interface ScheduleBlock {
  startTime: string;
  endTime: string;
  activity: Activity;
  court?: number;
}

export interface RotationTemplate {
  group: RotationGroup;
  blocks: ScheduleBlock[];
}

export interface ScheduleOverride {
  id: string;
  athleteId: string;
  date: string;
  originalGroup: RotationGroup;
  overrideGroup: RotationGroup;
  reason: string;
}

export interface CapacityConfig {
  courts: { count: number; maxAthletesPerCourt: number };
  buildingX: { maxAthletesPerSession: number };
}
