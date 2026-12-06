import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useOverviewAnalytics } from "@/services/api/analytics.api";
import type { AnalyticsQuery } from "@/types/analytics.type";
import { Users, UserCheck, FolderKanban, Flag, GraduationCap, CalendarDays, Clock } from "lucide-react";
import AnalyticsSubNav from "@/components/analytics/AnalyticsSubNav";
import { Skeleton } from "@/components/ui/skeleton";

const OverviewAnalyticsPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState<AnalyticsQuery>({ range: "today" });
  const { data, isLoading } = useOverviewAnalytics(query);

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title="Analytics Overview" description="Bird's eye view of your internship program" link="/admin/dashboard" />
      <AnalyticsSubNav />
      <AnalyticsFilters query={query} onChange={setQuery} />

      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <StatCard label="Total Interns" value={data.totalInterns} icon={Users} />
            <StatCard label="Total Mentors" value={data.totalMentors} icon={UserCheck} />
            <StatCard label="Attendance" value={`${data.todayAttendance.rate}%`} subtitle={`${data.todayAttendance.present} present / ${data.todayAttendance.absent} absent`} icon={Clock} />
            <StatCard label="Pending Leaves" value={data.pendingLeaves} icon={CalendarDays} />
            <StatCard label="Active Projects" value={data.activeProjects} icon={FolderKanban} />
            <StatCard label="Avg Progress" value={`${data.avgMilestoneProgress}%`} icon={Flag} />
            <StatCard label="Avg Marks" value={`${data.avgMarksScore}/10`} icon={GraduationCap} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Interns by College</CardTitle></CardHeader>
              <CardContent>
                {data.internsByCollege.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">
                    {data.internsByCollege.map((c) => (
                      <div key={c._id} className="flex justify-between text-sm">
                        <span>{c.name}</span><Badge variant="secondary">{c.count}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Interns by Batch</CardTitle></CardHeader>
              <CardContent>
                {data.internsByBatch.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">
                    {data.internsByBatch.map((b) => (
                      <div key={b._id} className="flex justify-between text-sm">
                        <span>{b.name}</span><Badge variant="secondary">{b.count}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Interns by Department</CardTitle></CardHeader>
              <CardContent>
                {data.internsByDepartment.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">
                    {data.internsByDepartment.map((d) => (
                      <div key={d._id} className="flex justify-between text-sm">
                        <span>{d.name}</span><Badge variant="secondary">{d.count}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Recent Activity</CardTitle></CardHeader>
            <CardContent>
              {data.recentActivity.length === 0 ? <p className="text-sm text-muted-foreground">No recent activity</p> : (
                <div className="space-y-2">
                  {data.recentActivity.map((a, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm border-b last:border-0 pb-2">
                      <Badge variant="outline" className="text-xs">{a.type}</Badge>
                      <span className="font-medium">{a.user}</span>
                      <span className="text-muted-foreground flex-1">{a.detail}</span>
                      <span className="text-xs text-muted-foreground">{new Date(a.time).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
};

export default OverviewAnalyticsPage;
