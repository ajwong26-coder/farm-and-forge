import type {
  Athlete,
  RotationTemplate,
  ScheduleOverride,
  CapacityConfig,
} from "./types";

export const capacityConfig: CapacityConfig = {
  courts: { count: 6, maxAthletesPerCourt: 3 },
  buildingX: { maxAthletesPerSession: 12 },
};

export const rotationTemplates: RotationTemplate[] = [
  {
    group: "A",
    blocks: [
      { startTime: "10:00", endTime: "13:00", activity: "tennis" },
      { startTime: "13:00", endTime: "15:00", activity: "building_x" },
      { startTime: "15:00", endTime: "18:00", activity: "education" },
    ],
  },
  {
    group: "B",
    blocks: [
      { startTime: "10:00", endTime: "12:00", activity: "building_x" },
      { startTime: "12:00", endTime: "15:00", activity: "tennis" },
      { startTime: "15:00", endTime: "18:00", activity: "education" },
    ],
  },
  {
    group: "C",
    blocks: [
      { startTime: "10:00", endTime: "13:00", activity: "education" },
      { startTime: "13:00", endTime: "15:00", activity: "building_x" },
      { startTime: "15:00", endTime: "18:00", activity: "tennis" },
    ],
  },
];

export const initialAthletes: Athlete[] = [
  // Group A — 10 athletes
  { id: "a1", firstName: "Marcus", lastName: "Chen", rotationGroup: "A", courtAssignment: 1, notes: [{ id: "n1", text: "Light day — recovering from weekend tournament", author: "Coach", createdAt: "2026-03-16T09:00:00Z" }] },
  { id: "a2", firstName: "Sofia", lastName: "Rodriguez", rotationGroup: "A", courtAssignment: 1, notes: [] },
  { id: "a3", firstName: "Jordan", lastName: "Williams", rotationGroup: "A", courtAssignment: 2, notes: [{ id: "n2", text: "Focus on serve mechanics this week", author: "Coach", createdAt: "2026-03-16T10:30:00Z" }] },
  { id: "a4", firstName: "Ava", lastName: "Patel", rotationGroup: "A", courtAssignment: 2, notes: [] },
  { id: "a5", firstName: "Liam", lastName: "Thompson", rotationGroup: "A", courtAssignment: 3, notes: [] },
  { id: "a6", firstName: "Isabella", lastName: "Nakamura", rotationGroup: "A", courtAssignment: 3, notes: [] },
  { id: "a7", firstName: "Ethan", lastName: "Brooks", rotationGroup: "A", courtAssignment: 4, notes: [] },
  { id: "a8", firstName: "Chloe", lastName: "Mbeki", rotationGroup: "A", courtAssignment: 4, notes: [{ id: "n3", text: "Cleared from physio — full activity", author: "Coach", createdAt: "2026-03-17T08:00:00Z" }] },
  { id: "a9", firstName: "Noah", lastName: "Fitzgerald", rotationGroup: "A", courtAssignment: 5, notes: [] },
  { id: "a10", firstName: "Mia", lastName: "Johansson", rotationGroup: "A", courtAssignment: 6, notes: [] },

  // Group B — 10 athletes
  { id: "b1", firstName: "Lucas", lastName: "Garcia", rotationGroup: "B", courtAssignment: 1, notes: [] },
  { id: "b2", firstName: "Emma", lastName: "O'Sullivan", rotationGroup: "B", courtAssignment: 1, notes: [] },
  { id: "b3", firstName: "Kai", lastName: "Washington", rotationGroup: "B", courtAssignment: 2, notes: [] },
  { id: "b4", firstName: "Aria", lastName: "Svensson", rotationGroup: "B", courtAssignment: 2, notes: [] },
  { id: "b5", firstName: "Jayden", lastName: "Kim", rotationGroup: "B", courtAssignment: 3, notes: [] },
  { id: "b6", firstName: "Riley", lastName: "Okonkwo", rotationGroup: "B", courtAssignment: 3, notes: [] },
  { id: "b7", firstName: "Owen", lastName: "Martinez", rotationGroup: "B", courtAssignment: 4, notes: [] },
  { id: "b8", firstName: "Harper", lastName: "Dubois", rotationGroup: "B", courtAssignment: 5, notes: [] },
  { id: "b9", firstName: "Caleb", lastName: "Anderson", rotationGroup: "B", courtAssignment: 5, notes: [] },
  { id: "b10", firstName: "Zoe", lastName: "Tanaka", rotationGroup: "B", courtAssignment: 6, notes: [] },

  // Group C — 10 athletes
  { id: "c1", firstName: "Aiden", lastName: "Murphy", rotationGroup: "C", courtAssignment: 1, notes: [] },
  { id: "c2", firstName: "Luna", lastName: "Petrov", rotationGroup: "C", courtAssignment: 1, notes: [] },
  { id: "c3", firstName: "Mason", lastName: "Rivera", rotationGroup: "C", courtAssignment: 2, notes: [] },
  { id: "c4", firstName: "Ella", lastName: "Hansen", rotationGroup: "C", courtAssignment: 2, notes: [] },
  { id: "c5", firstName: "Logan", lastName: "Adeyemi", rotationGroup: "C", courtAssignment: 3, notes: [] },
  { id: "c6", firstName: "Grace", lastName: "Kowalski", rotationGroup: "C", courtAssignment: 3, notes: [] },
  { id: "c7", firstName: "Carter", lastName: "Singh", rotationGroup: "C", courtAssignment: 4, notes: [] },
  { id: "c8", firstName: "Scarlett", lastName: "Yamamoto", rotationGroup: "C", courtAssignment: 4, notes: [] },
  { id: "c9", firstName: "Dylan", lastName: "Novak", rotationGroup: "C", courtAssignment: 5, notes: [] },
  { id: "c10", firstName: "Layla", lastName: "Brennan", rotationGroup: "C", courtAssignment: 6, notes: [] },
];

// Helper to get current week's Monday date
function getCurrentMonday(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().split("T")[0];
}

// Generate overrides relative to the current week
function generateOverrides(): ScheduleOverride[] {
  const monday = getCurrentMonday();
  const mondayDate = new Date(monday);
  const wednesday = new Date(mondayDate);
  wednesday.setDate(mondayDate.getDate() + 2);
  const friday = new Date(mondayDate);
  friday.setDate(mondayDate.getDate() + 4);

  const wednesdayStr = wednesday.toISOString().split("T")[0];
  const fridayStr = friday.toISOString().split("T")[0];

  return [
    {
      id: "ov1",
      athleteId: "a1",
      date: wednesdayStr,
      originalGroup: "A",
      overrideGroup: "C",
      reason: "Physio appointment — morning tennis conflicts with treatment",
    },
    {
      id: "ov2",
      athleteId: "b5",
      date: wednesdayStr,
      originalGroup: "B",
      overrideGroup: "A",
      reason: "Make-up court session with Group A coach",
    },
    {
      id: "ov3",
      athleteId: "c3",
      date: fridayStr,
      originalGroup: "C",
      overrideGroup: "B",
      reason: "Scheduling conflict with academic exam",
    },
  ];
}

export const initialOverrides = generateOverrides();
