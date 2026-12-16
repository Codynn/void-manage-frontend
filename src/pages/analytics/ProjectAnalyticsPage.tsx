import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useProjectAnalytics } from "@/services/api/analytics.api";
import type { AnalyticsQuery } from "@/types/analytics.type";
import { FolderKanban, CheckCircle, AlertTriangle, Users } from "lucide-react";
import AnalyticsSubNav from "@/components/analytics/AnalyticsSubNav";
import { Skeleton } from "@/components/ui/skeleton";

const ProjectAnalyticsPage = () => {
  const [query, setQuery] = useState<AnalyticsQuery>({ range: "this_month" });
  const { data, isLoading } = useProjectAnalytics(query);

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title="Project Analytics" description="Project progress and task completion insights" link="/admin/analytics" />
      <AnalyticsSubNav />
      <AnalyticsFilters query={query} onChange={setQuery} />

      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard label="Total Projects" value={data.totalProjects} icon={FolderKanban} />
            <StatCard label="Avg Progress" value={`${data.avgProgress}%`} />
            <StatCard label="Total Tasks" value={data.totalTasks} subtitle={`${data.taskCompletionRate}% complete`} icon={CheckCircle} />
            <StatCard label="Avg Tasks/Intern" value={data.avgTasksPerIntern} icon={Users} />
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x">
                <div className="md:pr-6 pb-4 md:pb-0">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">By Status</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm"><span>Assigned</span><span className="font-medium tabular-nums">{data.byStatus.ASSIGNED}</span></div>
                    <div className="flex justify-between text-sm"><span>In Progress</span><span className="font-medium tabular-nums">{data.byStatus.IN_PROGRESS}</span></div>
                    <div className="flex justify-between text-sm"><span>Completed</span><span className="font-medium tabular-nums">{data.byStatus.COMPLETED}</span></div>
                  </div>
                </div>
                <div className="md:px-6 pb-4 md:pb-0">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">By Type</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm"><span>Dummy</span><span className="font-medium tabular-nums">{data.byType.dummy}</span></div>
                    <div className="flex justify-between text-sm"><span>Major</span><span className="font-medium tabular-nums">{data.byType.major}</span></div>
                  </div>
                </div>
                <div className="md:pl-6">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Tasks</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm"><span>Pending</span><span className="font-medium tabular-nums">{data.tasksByStatus.pending}</span></div>
                    <div className="flex justify-between text-sm"><span>Completed</span><span className="font-medium tabular-nums">{data.tasksByStatus.completed}</span></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Top Contributors</CardTitle></CardHeader>
              <CardContent>
                {data.topContributors.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-1.5">{data.topContributors.map((c, i) => (
                    <div key={c._id} className="flex justify-between text-sm py-1 rounded px-1 hover:bg-muted/50 transition-colors">
                      <span>{i + 1}. {c.username}</span><span className="text-muted-foreground tabular-nums">{c.completedTasks} tasks</span>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5" />Overdue Projects
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.overdueProjects.length === 0 ? <p className="text-sm text-muted-foreground">None — all on track!</p> : (
                  <div className="space-y-1.5">{data.overdueProjects.map((p) => (
                    <div key={p._id} className="flex justify-between text-sm py-1 rounded px-1 hover:bg-muted/50 transition-colors">
                      <span>{p.name}</span>
                      <span className="text-muted-foreground tabular-nums">{p.progress}% · Due {new Date(p.endDate).toLocaleDateString()}</span>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </main>
  );
};

export default ProjectAnalyticsPage;
