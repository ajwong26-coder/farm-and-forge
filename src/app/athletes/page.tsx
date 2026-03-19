"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  getTodayString,
  getAthleteSchedule,
  formatTime,
  getOverridesForDate,
} from "@/lib/schedule-utils";
import { ACTIVITY_LABELS, ACTIVITY_COLORS } from "@/lib/constants";
import { Search } from "lucide-react";
import type { RotationGroup, Activity } from "@/lib/types";

const groupPatterns: Record<RotationGroup, Activity[]> = {
  A: ["tennis", "building_x", "education"],
  B: ["building_x", "tennis", "education"],
  C: ["education", "building_x", "tennis"],
};

export default function AthletesPage() {
  const { athletes, overrides } = useStore();
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<RotationGroup | "all">("all");

  const today = getTodayString();
  const todayOverrides = getOverridesForDate(overrides, today);

  const filtered = athletes.filter((a) => {
    const matchesSearch =
      search === "" ||
      `${a.firstName} ${a.lastName}`.toLowerCase().includes(search.toLowerCase());
    const matchesGroup = groupFilter === "all" || a.rotationGroup === groupFilter;
    return matchesSearch && matchesGroup;
  });

  const groups: RotationGroup[] = ["A", "B", "C"];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Athletes</h1>
          <p className="text-lg text-slate-500 mt-1">
            {athletes.length} athletes across 3 rotation groups
          </p>
        </div>
      </div>

      {/* Search/Filter Bar */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search athletes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white"
          />
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setGroupFilter("all")}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
              groupFilter === "all"
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            All
          </button>
          {groups.map((g) => (
            <button
              key={g}
              onClick={() => setGroupFilter(g)}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                groupFilter === g
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              Group {g}
            </button>
          ))}
        </div>
      </div>

      {/* Groups */}
      {groups
        .filter((g) => groupFilter === "all" || groupFilter === g)
        .map((group) => {
          const groupAthletes = filtered.filter((a) => a.rotationGroup === group);
          if (groupAthletes.length === 0 && groupFilter !== "all") return null;

          return (
            <div key={group} className="mb-8">
              {/* Group Header */}
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-lg font-bold text-slate-800">Group {group}</h2>
                <div className="flex items-center gap-0.5">
                  {groupPatterns[group].map((activity, i) => (
                    <div
                      key={i}
                      className="h-2 rounded-full"
                      style={{
                        width: activity === "building_x" ? 24 : 36,
                        backgroundColor: ACTIVITY_COLORS[activity],
                      }}
                    />
                  ))}
                </div>
                <span className="text-sm text-slate-400">
                  {groupPatterns[group].map((a) => ACTIVITY_LABELS[a]).join(" → ")}
                </span>
              </div>

              {/* Athlete Cards Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {groupAthletes.map((athlete) => {
                  const schedule = getAthleteSchedule(athlete, today, overrides);
                  const hasOverride = todayOverrides.some((o) => o.athleteId === athlete.id);
                  const initials = `${athlete.firstName[0]}${athlete.lastName[0]}`;
                  const activeNote = athlete.notes.length > 0 ? athlete.notes[athlete.notes.length - 1] : null;

                  return (
                    <Link
                      key={athlete.id}
                      href={`/athletes/${athlete.id}`}
                      className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 hover:shadow-md hover:border-slate-200 transition-all group"
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                          style={{ backgroundColor: ACTIVITY_COLORS[groupPatterns[athlete.rotationGroup][0]] }}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800 group-hover:text-slate-900 truncate">
                            {athlete.firstName} {athlete.lastName}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                              Group {athlete.rotationGroup}
                            </span>
                            {hasOverride && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 font-medium">
                                Override
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Today's schedule pills */}
                      <div className="flex items-center gap-1.5 mb-2">
                        {schedule.map((block, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-1 text-xs text-slate-500"
                          >
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: ACTIVITY_COLORS[block.activity] }}
                            />
                            <span>
                              {formatTime(block.startTime).replace(" ", "")}-{formatTime(block.endTime).replace(" ", "")}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Court assignment */}
                      <p className="text-xs text-slate-400 mb-1">
                        Court {athlete.courtAssignment}
                      </p>

                      {/* Note preview */}
                      {activeNote && (
                        <p className="text-xs text-slate-500 italic truncate mt-1" title={activeNote.text}>
                          &quot;{activeNote.text}&quot;
                        </p>
                      )}
                    </Link>
                  );
                })}
              </div>

              {groupAthletes.length === 0 && (
                <p className="text-sm text-slate-400 py-4">No athletes match your search</p>
              )}
            </div>
          );
        })}
    </div>
  );
}
