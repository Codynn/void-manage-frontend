import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard label="Total Phases" value={data.totalPhases} subtitle={`${data.phaseCompletionRate}% complete`} icon={Flag} />
            <StatCard label="Completed Phases" value={data.completedPhases} icon={CheckCircle} />
            <StatCard label="Total Checkpoints" value={data.totalCheckpoints} subtitle={`${data.checkpointCompletionRate}% approved`} icon={ListChecks} />
            <StatCard label="Avg Progress" value={`${data.avgProgressPerIntern}%`} subtitle={`${data.internsWithNoProgress} with 0%`} icon={Users} />
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x">
                <div className="md:pr-6 pb-4 md:pb-0">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Phases</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm"><span>Pending</span><span className="font-medium tabular-nums">{data.byStatus.pending}</span></div>
                    <div className="flex justify-between text-sm"><span>Approved</span><span className="font-medium tabular-nums">{data.byStatus.approved}</span></div>
                    <div className="flex justify-between text-sm"><span>Rejected</span><span className="font-medium tabular-nums">{data.byStatus.rejected}</span></div>
                  </div>
                </div>
                <div className="md:px-6 pb-4 md:pb-0">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Checkpoints</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm"><span>Pending</span><span className="font-medium tabular-nums">{data.checkpointsByStatus.pending}</span></div>
                    <div className="flex justify-between text-sm"><span>In Progress</span><span className="font-medium tabular-nums">{data.checkpointsByStatus["in progress"]}</span></div>
                    <div className="flex justify-between text-sm"><span>Approved</span><span className="font-medium tabular-nums">{data.checkpointsByStatus.approved}</span></div>
                  </div>
                </div>
                <div className="md:pl-6">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Daily Checklist</h4>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between"><span>Total items</span><span className="font-medium tabular-nums">{data.dailyChecklistCompletion.total}</span></div>
                    <div className="flex justify-between"><span>Completed</span><span className="font-medium tabular-nums">{data.dailyChecklistCompletion.completed}</span></div>
                    <div className="flex justify-between"><span>Rate</span><span className="font-medium tabular-nums">{data.dailyChecklistCompletion.rate}%</span></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
};

export default MilestoneAnalyticsPage;
