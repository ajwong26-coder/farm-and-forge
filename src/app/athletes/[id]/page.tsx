"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  getWeekDates,
  getAthleteSchedule,
  formatTime,
  formatDateShort,
  getEffectiveGroup,
  getOverridesForDate,
} from "@/lib/schedule-utils";
import { ACTIVITY_LABELS, ACTIVITY_COLORS } from "@/lib/constants";
import { ChevronLeft, MessageSquare, Clock, BarChart3 } from "lucide-react";
import type { RotationGroup, Activity } from "@/lib/types";

export default function AthleteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { athletes, overrides, addNote, updateAthleteGroup } = useStore();
  const [newNote, setNewNote] = useState("");

  const athlete = athletes.find((a) => a.id === params.id);

  if (!athlete) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-slate-500">Athlete not found</p>
        <Link href="/athletes" className="text-sm text-blue-600 hover:underline mt-2 inline-block">
          Back to Athletes
        </Link>
      </div>
    );
  }

  const weekDates = getWeekDates(new Date());
  const initials = `${athlete.firstName[0]}${athlete.lastName[0]}`;

  // Calculate stats
  const weekSchedules = weekDates.map((date) => ({
    date,
    schedule: getAthleteSchedule(athlete, date, overrides),
    effectiveGroup: getEffectiveGroup(athlete, date, overrides),
    hasOverride: overrides.some((o) => o.athleteId === athlete.id && o.date === date),
  }));

  const totalHours = weekSchedules.reduce((sum, day) => {
    return (
      sum +
      day.schedule.reduce((blockSum, block) => {
        const [sh, sm] = block.startTime.split(":").map(Number);
        const [eh, em] = block.endTime.split(":").map(Number);
        return blockSum + (eh + em / 60 - (sh + sm / 60));
      }, 0)
    );
  }, 0);

  // Court distribution
  const courtCounts: Record<number, number> = {};
  weekSchedules.forEach((day) => {
    const hasTennis = day.schedule.some((b) => b.activity === "tennis");
    if (hasTennis) {
      courtCounts[athlete.courtAssignment] = (courtCounts[athlete.courtAssignment] || 0) + 1;
    }
  });

  const scheduleChanges = weekSchedules.filter((d) => d.hasOverride).length;

  function handleAddNote() {
    if (!newNote.trim() || !athlete) return;
    addNote(athlete.id, newNote.trim());
    setNewNote("");
  }

  return (
    <div>
      {/* Back link */}
      <Link
        href="/athletes"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ChevronLeft size={16} />
        Back to Athletes
      </Link>

      {/* Athlete Header */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex items-center gap-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
            style={{ backgroundColor: ACTIVITY_COLORS[athlete.rotationGroup === "A" ? "tennis" : athlete.rotationGroup === "B" ? "building_x" : "education"] }}
          >
            {initials}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900">
              {athlete.firstName} {athlete.lastName}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-sm px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-medium">
                Group {athlete.rotationGroup}
              </span>
              <span className="text-sm text-slate-400">
                Court {athlete.courtAssignment}
              </span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Default Group
            </label>
            <select
              value={athlete.rotationGroup}
              onChange={(e) =>
                updateAthleteGroup(athlete.id, e.target.value as RotationGroup)
              }
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="A">Group A</option>
              <option value="B">Group B</option>
              <option value="C">Group C</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
            <Clock size={16} className="text-slate-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900">{totalHours}h</p>
            <p className="text-xs text-slate-500">Training This Week</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
            <BarChart3 size={16} className="text-slate-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900">
              Court {athlete.courtAssignment}
            </p>
            <p className="text-xs text-slate-500">Primary Assignment</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
            <MessageSquare size={16} className="text-slate-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900">{scheduleChanges}</p>
            <p className="text-xs text-slate-500">Overrides This Week</p>
          </div>
        </div>
      </div>

      {/* This Week's Schedule */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
          This Week&apos;s Schedule
        </h2>
        <div className="grid grid-cols-5 gap-3">
          {weekSchedules.map((day) => {
            const dayName = new Date(day.date + "T12:00:00").toLocaleDateString("en-US", {
              weekday: "short",
            });
            return (
              <div
                key={day.date}
                className={`rounded-lg border p-3 ${
                  day.hasOverride ? "border-amber-300 bg-amber-50" : "border-slate-100"
                }`}
              >
                <div className="text-xs font-medium text-slate-400 mb-0.5">{dayName}</div>
                <div className="text-xs text-slate-500 mb-2">{formatDateShort(day.date)}</div>
                {day.hasOverride && (
                  <div className="text-xs text-amber-600 font-medium mb-2">
                    Override → Group {day.effectiveGroup}
                  </div>
                )}
                <div className="space-y-1.5">
                  {day.schedule.map((block, i) => (
                    <div
                      key={i}
                      className="rounded px-2 py-1.5 text-xs"
                      style={{
                        backgroundColor: ACTIVITY_COLORS[block.activity] + "18",
                        color: ACTIVITY_COLORS[block.activity],
                      }}
                    >
                      <div className="font-semibold">{ACTIVITY_LABELS[block.activity]}</div>
                      <div className="opacity-70">
                        {formatTime(block.startTime)} – {formatTime(block.endTime)}
                      </div>
                      {block.activity === "tennis" && (
                        <div className="opacity-70">Court {athlete.courtAssignment}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Coach Notes */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
          Coach Notes
        </h2>

        {athlete.notes.length === 0 && (
          <p className="text-sm text-slate-400 mb-4">No notes yet</p>
        )}

        <div className="space-y-3 mb-4">
          {athlete.notes.map((note) => (
            <div key={note.id} className="border border-slate-100 rounded-lg p-3">
              <p className="text-sm text-slate-700">{note.text}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-medium text-slate-500">{note.author}</span>
                <span className="text-xs text-slate-300">
                  {new Date(note.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Add Note */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Add a coach note..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
            className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
          <button
            onClick={handleAddNote}
            disabled={!newNote.trim()}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Add Note
          </button>
        </div>
      </div>
    </div>
  );
}
