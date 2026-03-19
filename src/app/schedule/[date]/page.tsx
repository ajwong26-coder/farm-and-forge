"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { rotationTemplates, capacityConfig } from "@/lib/data";
import {
  formatDateFull,
  getDayOfWeekFromDate,
  formatTime,
  getEffectiveGroup,
  getOverridesForDate,
} from "@/lib/schedule-utils";
import { ACTIVITY_LABELS, ACTIVITY_BG_LIGHT, ACTIVITY_BORDER, ACTIVITY_TEXT } from "@/lib/constants";
import { ChevronLeft, ChevronRight, AlertCircle, Plus, X } from "lucide-react";
import type { RotationGroup, ScheduleOverride, Activity } from "@/lib/types";

export default function DailyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dateStr = params.date as string;
  const { athletes, overrides, addOverride, updateCourtAssignment } = useStore();
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideForm, setOverrideForm] = useState({
    athleteId: "",
    overrideGroup: "A" as RotationGroup,
    reason: "",
  });

  const dayOverrides = getOverridesForDate(overrides, dateStr);

  // Navigate between days
  const prevDate = new Date(dateStr + "T12:00:00");
  prevDate.setDate(prevDate.getDate() - 1);
  const nextDate = new Date(dateStr + "T12:00:00");
  nextDate.setDate(nextDate.getDate() + 1);
  const prevDateStr = prevDate.toISOString().split("T")[0];
  const nextDateStr = nextDate.toISOString().split("T")[0];

  // Build all time blocks for the day (merge overlapping activities)
  // The day has these distinct time windows:
  // 10:00-12:00, 12:00-13:00, 13:00-15:00, 15:00-18:00
  // But we render by the unique start/end blocks across all groups
  interface TimeWindow {
    startTime: string;
    endTime: string;
    activities: { activity: Activity; group: RotationGroup; athleteIds: string[] }[];
  }

  const timePoints = new Set<string>();
  for (const template of rotationTemplates) {
    for (const block of template.blocks) {
      timePoints.add(block.startTime);
      timePoints.add(block.endTime);
    }
  }
  const sortedTimes = Array.from(timePoints).sort();

  const timeWindows: TimeWindow[] = [];
  for (let i = 0; i < sortedTimes.length - 1; i++) {
    const start = sortedTimes[i];
    const end = sortedTimes[i + 1];
    const activities: TimeWindow["activities"] = [];

    for (const template of rotationTemplates) {
      for (const block of template.blocks) {
        if (block.startTime <= start && block.endTime >= end) {
          const groupAthletes = athletes.filter(
            (a) => getEffectiveGroup(a, dateStr, overrides) === template.group
          );
          activities.push({
            activity: block.activity,
            group: template.group,
            athleteIds: groupAthletes.map((a) => a.id),
          });
        }
      }
    }

    if (activities.length > 0) {
      timeWindows.push({ startTime: start, endTime: end, activities });
    }
  }

  function handleAddOverride() {
    if (!overrideForm.athleteId || !overrideForm.reason) return;
    const athlete = athletes.find((a) => a.id === overrideForm.athleteId);
    if (!athlete) return;

    const override: ScheduleOverride = {
      id: `ov-${Date.now()}`,
      athleteId: overrideForm.athleteId,
      date: dateStr,
      originalGroup: athlete.rotationGroup,
      overrideGroup: overrideForm.overrideGroup,
      reason: overrideForm.reason,
    };
    addOverride(override);
    setShowOverrideModal(false);
    setOverrideForm({ athleteId: "", overrideGroup: "A", reason: "" });
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link
            href={`/schedule/${prevDateStr}`}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {getDayOfWeekFromDate(dateStr)}
            </h1>
            <p className="text-lg text-slate-500">{formatDateFull(dateStr)}</p>
          </div>
          <Link
            href={`/schedule/${nextDateStr}`}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ChevronRight size={20} />
          </Link>
        </div>
        <button
          onClick={() => setShowOverrideModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <Plus size={16} />
          Add Override
        </button>
      </div>

      {/* Active Overrides Banner */}
      {dayOverrides.length > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-amber-800 mb-2">
            Active Overrides ({dayOverrides.length})
          </h3>
          <div className="space-y-1">
            {dayOverrides.map((ov) => {
              const a = athletes.find((at) => at.id === ov.athleteId);
              return (
                <p key={ov.id} className="text-sm text-amber-700">
                  <span className="font-medium">{a?.firstName} {a?.lastName}</span>{" "}
                  — moved from Group {ov.originalGroup} to Group {ov.overrideGroup}: {ov.reason}
                </p>
              );
            })}
          </div>
        </div>
      )}

      {/* Time Windows */}
      <div className="space-y-6">
        {timeWindows.map((window) => (
          <div key={`${window.startTime}-${window.endTime}`} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-lg font-bold text-slate-800">
                {formatTime(window.startTime)} — {formatTime(window.endTime)}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {window.activities.map((act) => {
                const groupAthletes = athletes.filter((a) =>
                  act.athleteIds.includes(a.id)
                );
                const hasOverrideAthletes = groupAthletes.some((a) =>
                  dayOverrides.some((o) => o.athleteId === a.id)
                );

                return (
                  <div
                    key={`${act.activity}-${act.group}`}
                    className={`rounded-lg border-l-4 ${ACTIVITY_BORDER[act.activity]} ${ACTIVITY_BG_LIGHT[act.activity]} p-4`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className={`text-sm font-semibold ${ACTIVITY_TEXT[act.activity]}`}>
                        {ACTIVITY_LABELS[act.activity]} — Group {act.group}
                      </h3>
                      <span className="text-xs text-slate-500">
                        {groupAthletes.length} athletes
                      </span>
                    </div>

                    {/* Tennis: Court Map */}
                    {act.activity === "tennis" && (
                      <div className="grid grid-cols-3 gap-3">
                        {Array.from({ length: 6 }, (_, i) => i + 1).map((court) => {
                          const courtAthletes = groupAthletes.filter(
                            (a) => a.courtAssignment === court
                          );
                          const isFull = courtAthletes.length >= capacityConfig.courts.maxAthletesPerCourt;

                          return (
                            <div
                              key={court}
                              className={`rounded-lg border p-3 ${
                                isFull
                                  ? "border-emerald-400 bg-emerald-100"
                                  : "border-emerald-200 bg-white"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-emerald-800">
                                  Court {court}
                                </span>
                                <span className={`text-xs font-medium ${
                                  isFull ? "text-emerald-600" : "text-slate-400"
                                }`}>
                                  {courtAthletes.length}/{capacityConfig.courts.maxAthletesPerCourt}
                                </span>
                              </div>
                              <div className="space-y-1">
                                {courtAthletes.map((a) => {
                                  const hasOverride = dayOverrides.some(
                                    (o) => o.athleteId === a.id
                                  );
                                  return (
                                    <div key={a.id} className="flex items-center gap-1.5">
                                      <Link
                                        href={`/athletes/${a.id}`}
                                        className="text-sm text-slate-700 hover:text-emerald-700 hover:underline"
                                      >
                                        {a.firstName} {a.lastName}
                                      </Link>
                                      {hasOverride && (
                                        <AlertCircle size={12} className="text-amber-500" />
                                      )}
                                    </div>
                                  );
                                })}
                                {courtAthletes.length === 0 && (
                                  <p className="text-xs text-slate-400 italic">Empty</p>
                                )}
                              </div>
                              {/* Court reassignment */}
                              {courtAthletes.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-emerald-100">
                                  {courtAthletes.map((a) => (
                                    <div key={a.id} className="flex items-center gap-1 mt-1">
                                      <span className="text-xs text-slate-400">{a.firstName[0]}{a.lastName[0]}→</span>
                                      <select
                                        value={a.courtAssignment}
                                        onChange={(e) =>
                                          updateCourtAssignment(a.id, Number(e.target.value))
                                        }
                                        className="text-xs border border-slate-200 rounded px-1 py-0.5 bg-white"
                                      >
                                        {Array.from({ length: 6 }, (_, i) => i + 1).map((c) => (
                                          <option key={c} value={c}>
                                            Court {c}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Building X: Roster with capacity bar */}
                    {act.activity === "building_x" && (
                      <div>
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                            <span>Capacity</span>
                            <span>
                              {groupAthletes.length}/{capacityConfig.buildingX.maxAthletesPerSession}
                            </span>
                          </div>
                          <div className="h-3 bg-blue-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full transition-all"
                              style={{
                                width: `${Math.min(
                                  (groupAthletes.length / capacityConfig.buildingX.maxAthletesPerSession) * 100,
                                  100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          {groupAthletes.map((a) => {
                            const hasOverride = dayOverrides.some((o) => o.athleteId === a.id);
                            return (
                              <Link
                                key={a.id}
                                href={`/athletes/${a.id}`}
                                className="text-sm text-slate-700 hover:text-blue-700 hover:underline flex items-center gap-1"
                              >
                                {a.firstName} {a.lastName}
                                {hasOverride && <AlertCircle size={12} className="text-amber-500" />}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Education: Simple roster */}
                    {act.activity === "education" && (
                      <div className="grid grid-cols-2 gap-1">
                        {groupAthletes.map((a) => {
                          const hasOverride = dayOverrides.some((o) => o.athleteId === a.id);
                          return (
                            <Link
                              key={a.id}
                              href={`/athletes/${a.id}`}
                              className="text-sm text-slate-700 hover:text-amber-700 hover:underline flex items-center gap-1"
                            >
                              {a.firstName} {a.lastName}
                              {hasOverride && <AlertCircle size={12} className="text-amber-500" />}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Override Modal */}
      {showOverrideModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Add Schedule Override</h2>
              <button
                onClick={() => setShowOverrideModal(false)}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Athlete
                </label>
                <select
                  value={overrideForm.athleteId}
                  onChange={(e) =>
                    setOverrideForm((f) => ({ ...f, athleteId: e.target.value }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">Select athlete...</option>
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.firstName} {a.lastName} (Group {a.rotationGroup})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Override to Group
                </label>
                <select
                  value={overrideForm.overrideGroup}
                  onChange={(e) =>
                    setOverrideForm((f) => ({
                      ...f,
                      overrideGroup: e.target.value as RotationGroup,
                    }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="A">Group A</option>
                  <option value="B">Group B</option>
                  <option value="C">Group C</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Reason
                </label>
                <input
                  type="text"
                  value={overrideForm.reason}
                  onChange={(e) =>
                    setOverrideForm((f) => ({ ...f, reason: e.target.value }))
                  }
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="E.g., physio appointment"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowOverrideModal(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddOverride}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800"
                >
                  Save Override
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
