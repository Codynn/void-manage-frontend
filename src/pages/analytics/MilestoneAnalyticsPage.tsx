import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMilestoneAnalytics } from "@/services/api/analytics.api";
import type { AnalyticsQuery } from "@/types/analytics.type";
import { Flag, CheckCircle, ListChecks, Users } from "lucide-react";
import AnalyticsSubNav from "@/components/analytics/AnalyticsSubNav";
import { Skeleton } from "@/components/ui/skeleton";

const MilestoneAnalyticsPage = () => {
  const [query, setQuery] = useState<AnalyticsQuery>({ range: "this_month" });
  const { data, isLoading } = useMilestoneAnalytics(query);

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title="Milestone Analytics" description="Phase and checkpoint progress insights" link="/admin/analytics" />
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
            <StatCard label="Total Phases" value={data.totalPhases} subtitle={`${data.phaseCompletionRate}% complete`} icon={Flag} />
            <StatCard label="Completed Phases" value={data.completedPhases} icon={CheckCircle} />
            <StatCard label="Total Checkpoints" value={data.totalCheckpoints} subtitle={`${data.checkpointCompletionRate}% approved`} icon={ListChecks} />
            <StatCard label="Avg Progress" value={`${data.avgProgressPerIntern}%`} subtitle={`${data.internsWithNoProgress} with 0%`} icon={Users} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Phases by Status</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm"><span>Pending</span><Badge variant="outline">{data.byStatus.pending}</Badge></div>
                <div className="flex justify-between text-sm"><span>Approved</span><Badge variant="default">{data.byStatus.approved}</Badge></div>
                <div className="flex justify-between text-sm"><span>Rejected</span><Badge variant="destructive">{data.byStatus.rejected}</Badge></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Checkpoints by Status</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm"><span>Pending</span><Badge variant="outline">{data.checkpointsByStatus.pending}</Badge></div>
                <div className="flex justify-between text-sm"><span>In Progress</span><Badge variant="default">{data.checkpointsByStatus["in progress"]}</Badge></div>
                <div className="flex justify-between text-sm"><span>Approved</span><Badge variant="secondary">{data.checkpointsByStatus.approved}</Badge></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Daily Checklist Completion</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>Total items: <strong>{data.dailyChecklistCompletion.total}</strong></p>
                <p>Completed: <strong>{data.dailyChecklistCompletion.completed}</strong></p>
                <p>Completion rate: <strong>{data.dailyChecklistCompletion.rate}%</strong></p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </main>
  );
};

export default MilestoneAnalyticsPage;
