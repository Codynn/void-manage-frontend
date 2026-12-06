import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Projects" value={data.totalProjects} icon={FolderKanban} />
            <StatCard label="Avg Progress" value={`${data.avgProgress}%`} />
            <StatCard label="Total Tasks" value={data.totalTasks} subtitle={`${data.taskCompletionRate}% complete`} icon={CheckCircle} />
            <StatCard label="Avg Tasks/Intern" value={data.avgTasksPerIntern} icon={Users} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Projects by Status</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm"><span>Assigned</span><Badge variant="outline">{data.byStatus.ASSIGNED}</Badge></div>
                <div className="flex justify-between text-sm"><span>In Progress</span><Badge variant="default">{data.byStatus.IN_PROGRESS}</Badge></div>
                <div className="flex justify-between text-sm"><span>Completed</span><Badge variant="secondary">{data.byStatus.COMPLETED}</Badge></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Projects by Type</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm"><span>Dummy</span><Badge variant="outline">{data.byType.dummy}</Badge></div>
                <div className="flex justify-between text-sm"><span>Major</span><Badge variant="default">{data.byType.major}</Badge></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Tasks by Status</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm"><span>Pending</span><Badge variant="outline">{data.tasksByStatus.pending}</Badge></div>
                <div className="flex justify-between text-sm"><span>Completed</span><Badge variant="default">{data.tasksByStatus.completed}</Badge></div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Top Contributors</CardTitle></CardHeader>
              <CardContent>
                {data.topContributors.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">{data.topContributors.map((c, i) => (
                    <div key={c._id} className="flex justify-between text-sm">
                      <span>{i + 1}. {c.username}</span><span className="text-muted-foreground">{c.completedTasks} tasks</span>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-3.5 w-3.5" />Overdue Projects</CardTitle></CardHeader>
              <CardContent>
                {data.overdueProjects.length === 0 ? <p className="text-sm text-muted-foreground">None — all on track!</p> : (
                  <div className="space-y-2">{data.overdueProjects.map((p) => (
                    <div key={p._id} className="flex justify-between text-sm">
                      <span>{p.name}</span>
                      <span className="text-muted-foreground">{p.progress}% · Due {new Date(p.endDate).toLocaleDateString()}</span>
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
