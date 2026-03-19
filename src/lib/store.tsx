"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { Athlete, ScheduleOverride, CoachNote, RotationGroup } from "./types";
import { initialAthletes, initialOverrides } from "./data";

interface StoreContextType {
  athletes: Athlete[];
  overrides: ScheduleOverride[];
  addOverride: (override: ScheduleOverride) => void;
  removeOverride: (id: string) => void;
  addNote: (athleteId: string, text: string) => void;
  updateAthleteGroup: (athleteId: string, group: RotationGroup) => void;
  updateCourtAssignment: (athleteId: string, court: number) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [athletes, setAthletes] = useState<Athlete[]>(initialAthletes);
  const [overrides, setOverrides] = useState<ScheduleOverride[]>(initialOverrides);

  const addOverride = useCallback((override: ScheduleOverride) => {
    setOverrides((prev) => [...prev.filter((o) => !(o.athleteId === override.athleteId && o.date === override.date)), override]);
  }, []);

  const removeOverride = useCallback((id: string) => {
    setOverrides((prev) => prev.filter((o) => o.id !== id));
  }, []);

  const addNote = useCallback((athleteId: string, text: string) => {
    const note: CoachNote = {
      id: `note-${Date.now()}`,
      text,
      author: "Coach",
      createdAt: new Date().toISOString(),
    };
    setAthletes((prev) =>
      prev.map((a) =>
        a.id === athleteId ? { ...a, notes: [...a.notes, note] } : a
      )
    );
  }, []);

  const updateAthleteGroup = useCallback((athleteId: string, group: RotationGroup) => {
    setAthletes((prev) =>
      prev.map((a) => (a.id === athleteId ? { ...a, rotationGroup: group } : a))
    );
  }, []);

  const updateCourtAssignment = useCallback((athleteId: string, court: number) => {
    setAthletes((prev) =>
      prev.map((a) => (a.id === athleteId ? { ...a, courtAssignment: court } : a))
    );
  }, []);

  return (
    <StoreContext.Provider
      value={{
        athletes,
        overrides,
        addOverride,
        removeOverride,
        addNote,
        updateAthleteGroup,
        updateCourtAssignment,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
