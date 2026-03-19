import type { Activity } from "./types";

export const ACTIVITY_COLORS: Record<Activity, string> = {
  tennis: "#10B981",
  building_x: "#3B82F6",
  education: "#F59E0B",
};

export const ACTIVITY_BG: Record<Activity, string> = {
  tennis: "bg-emerald-500",
  building_x: "bg-blue-500",
  education: "bg-amber-500",
};

export const ACTIVITY_BG_LIGHT: Record<Activity, string> = {
  tennis: "bg-emerald-50",
  building_x: "bg-blue-50",
  education: "bg-amber-50",
};

export const ACTIVITY_BORDER: Record<Activity, string> = {
  tennis: "border-emerald-500",
  building_x: "border-blue-500",
  education: "border-amber-500",
};

export const ACTIVITY_TEXT: Record<Activity, string> = {
  tennis: "text-emerald-700",
  building_x: "text-blue-700",
  education: "text-amber-700",
};

export const ACTIVITY_LABELS: Record<Activity, string> = {
  tennis: "Tennis",
  building_x: "Building X",
  education: "Education",
};

export const GROUP_COLORS: Record<string, string> = {
  A: "#10B981",
  B: "#3B82F6",
  C: "#F59E0B",
};

export const DAYS_OF_WEEK = ["monday", "tuesday", "wednesday", "thursday", "friday"] as const;

export const DAY_LABELS: Record<string, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
};
