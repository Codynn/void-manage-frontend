import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAttendanceAnalytics } from "@/services/api/analytics.api";
import type { AnalyticsQuery } from "@/types/analytics.type";
import { Clock, Users, AlertTriangle, Flag } from "lucide-react";
import AnalyticsSubNav from "@/components/analytics/AnalyticsSubNav";
import { Skeleton } from "@/components/ui/skeleton";

const AttendanceAnalyticsPage = () => {
  const [query, setQuery] = useState<AnalyticsQuery>({ range: "today" });
  const { data, isLoading } = useAttendanceAnalytics(query);

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title="Attendance Analytics" description="Check-in patterns and time tracking insights" link="/admin/analytics" />
      <AnalyticsSubNav />
      <AnalyticsFilters query={query} onChange={setQuery} />

      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard label="Total Check-ins" value={data.totalCheckIns} icon={Clock} />
            <StatCard label="Attendance Rate" value={`${data.attendanceRate}%`} subtitle={`${data.uniqueInternsPresent} / ${data.totalInternsExpected} interns`} icon={Users} />
            <StatCard label="Total Hours" value={data.totalHoursWorked} subtitle={`Avg ${data.avgHoursPerDay}h/day/intern`} icon={Clock} />
            <StatCard label="Late Check-ins" value={data.lateCheckIns} icon={AlertTriangle} />
            <StatCard label="Flagged Sessions" value={data.flaggedSessions} icon={Flag} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Daily Breakdown</CardTitle></CardHeader>
              <CardContent>
                {data.dailyBreakdown.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="border-b text-left text-muted-foreground">
                        <th className="pb-2 pr-4 font-medium">Date</th><th className="pb-2 pr-4 font-medium">Present</th><th className="pb-2 pr-4 font-medium">Total Hours</th><th className="pb-2 font-medium">Avg Hours</th>
                      </tr></thead>
                      <tbody>{data.dailyBreakdown.map((d) => (
                        <tr key={d.date} className="border-b last:border-0 transition-colors hover:bg-muted/50">
                          <td className="py-2 pr-4">{d.date}</td>
                          <td className="py-2 pr-4 tabular-nums">{d.presentCount}</td>
                          <td className="py-2 pr-4 tabular-nums">{d.totalHours}</td>
                          <td className="py-2 tabular-nums">{d.avgHours}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">People</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-medium text-muted-foreground mb-2">Top Attendees</h4>
                    {data.topAttendees.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                      <div className="space-y-1.5">{data.topAttendees.map((a, i) => (
                        <div key={a._id} className="flex justify-between text-sm py-1 rounded px-1 hover:bg-muted/50 transition-colors">
                          <span>{i + 1}. {a.username}</span>
                          <span className="text-muted-foreground tabular-nums">{a.totalHours}h ({a.sessions})</span>
                        </div>
                      ))}</div>
                    )}
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="text-xs font-medium text-muted-foreground mb-2">Absentees</h4>
                    {data.absentees.length === 0 ? <p className="text-sm text-muted-foreground">Everyone checked in!</p> : (
                      <div className="space-y-1.5">{data.absentees.map((a) => (
                        <div key={a._id} className="flex justify-between text-sm py-1 rounded px-1 hover:bg-muted/50 transition-colors">
                          <span>{a.username}</span><span className="text-muted-foreground text-xs">{a.email}</span>
                        </div>
                      ))}</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </main>
  );
};

export default AttendanceAnalyticsPage;
