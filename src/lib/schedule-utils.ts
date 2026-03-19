import type { Athlete, RotationGroup, ScheduleBlock, ScheduleOverride, Activity } from "./types";
import { rotationTemplates, capacityConfig } from "./data";

export function getEffectiveGroup(
  athlete: Athlete,
  date: string,
  overrides: ScheduleOverride[]
): RotationGroup {
  const override = overrides.find(
    (o) => o.athleteId === athlete.id && o.date === date
  );
  return override ? override.overrideGroup : athlete.rotationGroup;
}

export function getScheduleForGroup(group: RotationGroup): ScheduleBlock[] {
  const template = rotationTemplates.find((t) => t.group === group);
  return template ? template.blocks : [];
}

export function getAthleteSchedule(
  athlete: Athlete,
  date: string,
  overrides: ScheduleOverride[]
): ScheduleBlock[] {
  const group = getEffectiveGroup(athlete, date, overrides);
  return getScheduleForGroup(group);
}

export function getAthletesInActivity(
  athletes: Athlete[],
  overrides: ScheduleOverride[],
  date: string,
  activity: Activity,
  timeSlot: string
): Athlete[] {
  return athletes.filter((athlete) => {
    const schedule = getAthleteSchedule(athlete, date, overrides);
    return schedule.some(
      (block) =>
        block.activity === activity &&
        block.startTime === timeSlot
    );
  });
}

export function getCourtAthletes(
  athletes: Athlete[],
  overrides: ScheduleOverride[],
  date: string,
  court: number,
  tennisStartTime: string
): Athlete[] {
  return athletes.filter((athlete) => {
    const schedule = getAthleteSchedule(athlete, date, overrides);
    const hasTennis = schedule.some(
      (block) => block.activity === "tennis" && block.startTime === tennisStartTime
    );
    return hasTennis && athlete.courtAssignment === court;
  });
}

export function getTennisSessionsForDate(
  athletes: Athlete[],
  overrides: ScheduleOverride[],
  date: string
): { startTime: string; endTime: string; group: RotationGroup }[] {
  const sessions: { startTime: string; endTime: string; group: RotationGroup }[] = [];

  for (const template of rotationTemplates) {
    const tennisBlock = template.blocks.find((b) => b.activity === "tennis");
    if (tennisBlock) {
      // Check if any athletes are actually scheduled for this session on this date
      const athletesInSession = athletes.filter((a) => {
        const effectiveGroup = getEffectiveGroup(a, date, overrides);
        return effectiveGroup === template.group;
      });
      if (athletesInSession.length > 0) {
        sessions.push({
          startTime: tennisBlock.startTime,
          endTime: tennisBlock.endTime,
          group: template.group,
        });
      }
    }
  }

  return sessions;
}

export function getBuildingXSessionsForDate(
  athletes: Athlete[],
  overrides: ScheduleOverride[],
  date: string
): { startTime: string; endTime: string; group: RotationGroup; athleteCount: number }[] {
  const sessions: { startTime: string; endTime: string; group: RotationGroup; athleteCount: number }[] = [];

  for (const template of rotationTemplates) {
    const bxBlock = template.blocks.find((b) => b.activity === "building_x");
    if (bxBlock) {
      const athleteCount = athletes.filter((a) => {
        const effectiveGroup = getEffectiveGroup(a, date, overrides);
        return effectiveGroup === template.group;
      }).length;
      sessions.push({
        startTime: bxBlock.startTime,
        endTime: bxBlock.endTime,
        group: template.group,
        athleteCount,
      });
    }
  }

  return sessions;
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours > 12 ? hours - 12 : hours;
  return minutes === 0 ? `${displayHour} ${period}` : `${displayHour}:${minutes.toString().padStart(2, "0")} ${period}`;
}

export function getWeekDates(referenceDate: Date): string[] {
  const day = referenceDate.getDay();
  const diff = referenceDate.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(referenceDate);
  monday.setDate(diff);
  monday.setHours(0, 0, 0, 0);

  const dates: string[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatDateFull(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function getDayOfWeekFromDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

export function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

export function getOverridesForDate(
  overrides: ScheduleOverride[],
  date: string
): ScheduleOverride[] {
  return overrides.filter((o) => o.date === date);
}

export function getOverridesForWeek(
  overrides: ScheduleOverride[],
  weekDates: string[]
): ScheduleOverride[] {
  return overrides.filter((o) => weekDates.includes(o.date));
}

export function getCourtUtilization(
  athletes: Athlete[],
  overrides: ScheduleOverride[],
  date: string,
  tennisStartTime: string,
  courtNumber: number
): number {
  return getCourtAthletes(athletes, overrides, date, courtNumber, tennisStartTime).length;
}

export function totalSlotsFilledForTennisSession(
  athletes: Athlete[],
  overrides: ScheduleOverride[],
  date: string,
  tennisStartTime: string
): number {
  let total = 0;
  for (let court = 1; court <= capacityConfig.courts.count; court++) {
    total += getCourtUtilization(athletes, overrides, date, tennisStartTime, court);
  }
  return total;
}
