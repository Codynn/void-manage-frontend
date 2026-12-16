import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMarksAnalytics } from "@/services/api/analytics.api";
import type { AnalyticsQuery } from "@/types/analytics.type";
import { GraduationCap, TrendingUp, TrendingDown } from "lucide-react";
import AnalyticsSubNav from "@/components/analytics/AnalyticsSubNav";
import { Skeleton } from "@/components/ui/skeleton";

const MarksAnalyticsPage = () => {
  const [query, setQuery] = useState<AnalyticsQuery>({ range: "this_month" });
  const { data, isLoading } = useMarksAnalytics(query);

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title="Marks Analytics" description="Performance scoring insights across categories" link="/admin/analytics" />
      <AnalyticsSubNav />
      <AnalyticsFilters query={query} onChange={setQuery} />

      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard label="Marked Interns" value={data.totalMarkedInterns} icon={GraduationCap} />
            <StatCard label="Overall Avg Score" value={`${data.overallAvgScore}/10`} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Avg Score by Category</CardTitle></CardHeader>
              <CardContent>
                {data.avgScoreByCategory.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-3">{data.avgScoreByCategory.map((c) => (
                    <div key={c.category} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{c.category.replace(/_/g, " ")}</span>
                        <span className="font-medium tabular-nums">{c.avgScore}/10</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${c.avgScore * 10}%` }} />
                      </div>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Rankings</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                      <TrendingUp className="h-3 w-3" />Top Performers
                    </h4>
                    {data.topPerformers.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                      <div className="space-y-1.5">{data.topPerformers.map((p, i) => (
                        <div key={p._id} className="flex justify-between text-sm py-1 rounded px-1 hover:bg-muted/50 transition-colors">
                          <span>{i + 1}. {p.username}</span><span className="font-medium tabular-nums">{p.avgScore}/10</span>
                        </div>
                      ))}</div>
                    )}
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                      <TrendingDown className="h-3 w-3" />Needs Improvement
                    </h4>
                    {data.lowPerformers.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                      <div className="space-y-1.5">{data.lowPerformers.map((p, i) => (
                        <div key={p._id} className="flex justify-between text-sm py-1 rounded px-1 hover:bg-muted/50 transition-colors">
                          <span>{i + 1}. {p.username}</span><span className="font-medium tabular-nums text-muted-foreground">{p.avgScore}/10</span>
                        </div>
                      ))}</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Score Distribution</CardTitle></CardHeader>
            <CardContent>
              {Object.keys(data.scoreDistribution).length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                <div className="flex items-end gap-3 h-36 px-2">
                  {Object.entries(data.scoreDistribution).map(([range, count]) => {
                    const max = Math.max(...Object.values(data.scoreDistribution), 1);
                    return (
                      <div key={range} className="flex-1 flex flex-col items-center gap-1.5">
                        <span className="text-xs font-medium tabular-nums">{count}</span>
                        <div className="w-full bg-primary/80 rounded-t transition-all hover:bg-primary" style={{ height: `${(count / max) * 100}%`, minHeight: count > 0 ? "8px" : "2px" }} />
                        <span className="text-[10px] text-muted-foreground leading-tight text-center">{range}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
};

export default MarksAnalyticsPage;
