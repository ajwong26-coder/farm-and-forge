"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { rotationTemplates } from "@/lib/data";
import {
  getWeekDates,
  formatDateShort,
  formatTime,
  getEffectiveGroup,
} from "@/lib/schedule-utils";
import {
  ACTIVITY_LABELS,
  ACTIVITY_COLORS,
  DAY_LABELS,
} from "@/lib/constants";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Activity } from "@/lib/types";

const HOUR_HEIGHT = 64;
const START_HOUR = 10;
const END_HOUR = 18;
const TOTAL_HOURS = END_HOUR - START_HOUR;

function timeToOffset(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h - START_HOUR + m / 60) * HOUR_HEIGHT;
}

function durationHeight(start: string, end: string): number {
  return timeToOffset(end) - timeToOffset(start);
}

const activityBg: Record<Activity, string> = {
  tennis: "bg-emerald-500/90",
  building_x: "bg-blue-500/90",
  education: "bg-amber-500/90",
};

export default function SchedulePage() {
  const { athletes, overrides } = useStore();
  const [weekOffset, setWeekOffset] = useState(0);

  const referenceDate = new Date();
  referenceDate.setDate(referenceDate.getDate() + weekOffset * 7);
  const weekDates = getWeekDates(referenceDate);

  const weekLabel = `${formatDateShort(weekDates[0])} — ${formatDateShort(weekDates[4])}`;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Weekly Schedule</h1>
          <p className="text-lg text-slate-500 mt-1">{weekLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
          >
            This Week
          </button>
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Schedule Grid */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-[60px_repeat(5,1fr)]">
          {/* Time axis header */}
          <div className="border-b border-r border-slate-100 p-2" />
          {/* Day headers */}
          {weekDates.map((date, i) => {
            const dayName = new Date(date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });
            return (
              <div
                key={date}
                className="border-b border-slate-100 px-3 py-3 text-center"
              >
                <div className="text-xs font-medium text-slate-400 uppercase">{dayName}</div>
                <div className="text-sm font-semibold text-slate-700">{formatDateShort(date)}</div>
              </div>
            );
          })}

          {/* Time rows + day columns */}
          <div className="border-r border-slate-100 relative" style={{ height: TOTAL_HOURS * HOUR_HEIGHT }}>
            {Array.from({ length: TOTAL_HOURS }, (_, i) => (
              <div
                key={i}
                className="absolute left-0 right-0 flex items-start justify-end pr-2 text-xs text-slate-400"
                style={{ top: i * HOUR_HEIGHT }}
              >
                <span className="mt-[-6px]">{formatTime(`${START_HOUR + i}:00`)}</span>
              </div>
            ))}
          </div>

          {weekDates.map((date) => {
            // For each day, compute the blocks per group that have athletes
            const dayBlocks: {
              group: string;
              activity: Activity;
              startTime: string;
              endTime: string;
              count: number;
            }[] = [];

            for (const template of rotationTemplates) {
              const groupAthletes = athletes.filter(
                (a) => getEffectiveGroup(a, date, overrides) === template.group
              );
              for (const block of template.blocks) {
                dayBlocks.push({
                  group: template.group,
                  activity: block.activity,
                  startTime: block.startTime,
                  endTime: block.endTime,
                  count: groupAthletes.length,
                });
              }
            }

            return (
              <div
                key={date}
                className="relative border-r border-slate-100 last:border-r-0"
                style={{ height: TOTAL_HOURS * HOUR_HEIGHT }}
              >
                {/* Hour grid lines */}
                {Array.from({ length: TOTAL_HOURS }, (_, i) => (
                  <div
                    key={i}
                    className="absolute left-0 right-0 border-t border-slate-50"
                    style={{ top: i * HOUR_HEIGHT }}
                  />
                ))}

                {/* Schedule blocks */}
                {dayBlocks.map((block, idx) => {
                  const top = timeToOffset(block.startTime);
                  const height = durationHeight(block.startTime, block.endTime);

                  return (
                    <Link
                      key={idx}
                      href={`/schedule/${date}`}
                      className={`absolute left-1 right-1 rounded-lg px-2 py-1.5 ${activityBg[block.activity]} text-white hover:opacity-90 transition-opacity cursor-pointer overflow-hidden`}
                      style={{ top: top + 1, height: height - 2 }}
                    >
                      <div className="text-xs font-semibold truncate">
                        {ACTIVITY_LABELS[block.activity]}
                      </div>
                      <div className="text-xs opacity-80 truncate">
                        Group {block.group} · {block.count} athletes
                      </div>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
