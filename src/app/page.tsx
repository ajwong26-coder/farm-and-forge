"use client";

import { useStore } from "@/lib/store";
import { capacityConfig } from "@/lib/data";
import {
  getTodayString,
  formatDateFull,
  getDayOfWeekFromDate,
  getTennisSessionsForDate,
  getBuildingXSessionsForDate,
  getAthletesInActivity,
  getCourtUtilization,
  totalSlotsFilledForTennisSession,
  formatTime,
  getWeekDates,
  getOverridesForWeek,
  getEffectiveGroup,
} from "@/lib/schedule-utils";
import { ACTIVITY_LABELS } from "@/lib/constants";
import CircularProgress from "@/components/CircularProgress";
import { AlertTriangle, CheckCircle, CalendarDays, Users, Activity, Repeat } from "lucide-react";

export default function DashboardPage() {
  const { athletes, overrides } = useStore();
  const today = getTodayString();
  const weekDates = getWeekDates(new Date());
  const weekOverrides = getOverridesForWeek(overrides, weekDates);

  const tennisSessions = getTennisSessionsForDate(athletes, overrides, today);
  const bxSessions = getBuildingXSessionsForDate(athletes, overrides, today);

  // Calculate total scheduled athletes today
  const totalScheduled = athletes.length;

  // Calculate overall utilization
  const totalTennisSlots = tennisSessions.length * capacityConfig.courts.count * capacityConfig.courts.maxAthletesPerCourt;
  const totalTennisFilled = tennisSessions.reduce(
    (sum, s) => sum + totalSlotsFilledForTennisSession(athletes, overrides, today, s.startTime),
    0
  );
  const totalBxSlots = bxSessions.length * capacityConfig.buildingX.maxAthletesPerSession;
  const totalBxFilled = bxSessions.reduce((sum, s) => sum + s.athleteCount, 0);
  const overallUtil =
    totalTennisSlots + totalBxSlots > 0
      ? Math.round(((totalTennisFilled + totalBxFilled) / (totalTennisSlots + totalBxSlots)) * 100)
      : 0;

  // Detect conflicts
  const alerts: { type: "error" | "warning"; message: string }[] = [];
  for (const session of tennisSessions) {
    for (let court = 1; court <= capacityConfig.courts.count; court++) {
      const count = getCourtUtilization(athletes, overrides, today, session.startTime, court);
      if (count > capacityConfig.courts.maxAthletesPerCourt) {
        alerts.push({
          type: "error",
          message: `Court ${court} over capacity (${count}/${capacityConfig.courts.maxAthletesPerCourt}) at ${formatTime(session.startTime)}`,
        });
      }
    }
  }
  for (const session of bxSessions) {
    if (session.athleteCount > capacityConfig.buildingX.maxAthletesPerSession) {
      alerts.push({
        type: "error",
        message: `Building X over capacity (${session.athleteCount}/${capacityConfig.buildingX.maxAthletesPerSession}) at ${formatTime(session.startTime)}`,
      });
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-lg text-slate-500 mt-1">
          {formatDateFull(today)} &mdash; {getDayOfWeekFromDate(today)}
        </p>
      </div>

      {/* Capacity Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* Tennis */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Tennis Courts</h3>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <Activity size={16} className="text-emerald-600" />
            </div>
          </div>
          <div className="flex items-center gap-6">
            {tennisSessions.map((session) => {
              const filled = totalSlotsFilledForTennisSession(athletes, overrides, today, session.startTime);
              const maxSlots = capacityConfig.courts.count * capacityConfig.courts.maxAthletesPerCourt;
              return (
                <div key={session.startTime} className="text-center">
                  <CircularProgress value={filled} max={maxSlots} size={72} label={`${formatTime(session.startTime)}`} />
                </div>
              );
            })}
            {tennisSessions.length === 0 && (
              <p className="text-sm text-slate-400">No tennis sessions today</p>
            )}
          </div>
        </div>

        {/* Building X */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Building X</h3>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Activity size={16} className="text-blue-600" />
            </div>
          </div>
          <div className="flex items-center gap-6">
            {bxSessions.map((session) => (
              <div key={session.startTime} className="text-center">
                <CircularProgress
                  value={session.athleteCount}
                  max={capacityConfig.buildingX.maxAthletesPerSession}
                  size={72}
                  label={`${formatTime(session.startTime)}`}
                />
              </div>
            ))}
            {bxSessions.length === 0 && (
              <p className="text-sm text-slate-400">No Building X sessions today</p>
            )}
          </div>
        </div>

        {/* Education */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Education</h3>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <Activity size={16} className="text-amber-600" />
            </div>
          </div>
          <div className="space-y-2">
            {["10:00", "12:00", "13:00", "15:00"].map((time) => {
              const eduAthletes = getAthletesInActivity(athletes, overrides, today, "education", time);
              if (eduAthletes.length === 0) return null;
              return (
                <div key={time} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{formatTime(time)}</span>
                  <span className="text-sm font-semibold text-slate-800">
                    {eduAthletes.length} students
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main content: Heatmap + Alerts */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* Court Utilization Heatmap */}
        <div className="col-span-2 bg-white rounded-xl shadow-sm p-6 border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
            Court Utilization
          </h3>
          {tennisSessions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left text-xs font-medium text-slate-400 pb-3 pr-4">Court</th>
                    {tennisSessions.map((s) => (
                      <th key={s.startTime} className="text-center text-xs font-medium text-slate-400 pb-3 px-2">
                        Group {s.group}<br />
                        <span className="text-slate-300">{formatTime(s.startTime)}–{formatTime(s.endTime)}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: capacityConfig.courts.count }, (_, i) => i + 1).map((court) => (
                    <tr key={court}>
                      <td className="text-sm font-medium text-slate-700 py-2 pr-4">Court {court}</td>
                      {tennisSessions.map((session) => {
                        const courtAthletes = athletes.filter((a) => {
                          const effectiveGroup = getEffectiveGroup(a, today, overrides);
                          if (effectiveGroup !== session.group) return false;
                          return a.courtAssignment === court;
                        });
                        const count = courtAthletes.length;
                        const max = capacityConfig.courts.maxAthletesPerCourt;

                        let bgColor = "bg-slate-50";
                        if (count === 1) bgColor = "bg-emerald-100";
                        else if (count === 2) bgColor = "bg-emerald-300";
                        else if (count >= 3) bgColor = "bg-emerald-500";

                        return (
                          <td key={session.startTime} className="py-2 px-2">
                            <div
                              className={`${bgColor} rounded-lg px-3 py-2 text-center min-w-[100px] ${count >= 3 ? "text-white" : "text-slate-700"}`}
                            >
                              <div className="text-xs font-medium">
                                {courtAthletes.map((a) => `${a.firstName[0]}${a.lastName[0]}`).join(" · ") || "—"}
                              </div>
                              <div className={`text-xs mt-0.5 ${count >= 3 ? "text-emerald-100" : "text-slate-400"}`}>
                                {count}/{max}
                              </div>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-400">No tennis sessions scheduled today</p>
          )}
        </div>

        {/* Alerts Panel */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Alerts</h3>
          {alerts.length === 0 ? (
            <div className="flex items-center gap-3 bg-emerald-50 rounded-lg p-4">
              <CheckCircle size={20} className="text-emerald-500" />
              <div>
                <p className="text-sm font-semibold text-emerald-800">All Clear</p>
                <p className="text-xs text-emerald-600">No conflicts or capacity issues detected</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-3 rounded-lg p-3 ${
                    alert.type === "error" ? "bg-red-50" : "bg-amber-50"
                  }`}
                >
                  <AlertTriangle
                    size={16}
                    className={`mt-0.5 ${alert.type === "error" ? "text-red-500" : "text-amber-500"}`}
                  />
                  <p className={`text-sm ${alert.type === "error" ? "text-red-700" : "text-amber-700"}`}>
                    {alert.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-100 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
            <Users size={18} className="text-slate-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{totalScheduled}</p>
            <p className="text-xs text-slate-500">Athletes Scheduled Today</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-100 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
            <CalendarDays size={18} className="text-slate-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{overallUtil}%</p>
            <p className="text-xs text-slate-500">Overall Utilization</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-100 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
            <Repeat size={18} className="text-slate-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{weekOverrides.length}</p>
            <p className="text-xs text-slate-500">Overrides This Week</p>
          </div>
        </div>
      </div>
    </div>
  );
}
