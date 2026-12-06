import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <StatCard label="Marked Interns" value={data.totalMarkedInterns} icon={GraduationCap} />
            <StatCard label="Overall Avg Score" value={`${data.overallAvgScore}/10`} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Avg Score by Category</CardTitle></CardHeader>
              <CardContent>
                {data.avgScoreByCategory.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">{data.avgScoreByCategory.map((c) => (
                    <div key={c.category} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{c.category.replace(/_/g, " ")}</span>
                        <span className="font-medium">{c.avgScore}/10</span>
                      </div>
                      <div className="h-2 bg-muted rounded overflow-hidden">
                        <div className="h-full bg-primary rounded" style={{ width: `${c.avgScore * 10}%` }} />
                      </div>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="h-3.5 w-3.5" />Top Performers</CardTitle></CardHeader>
              <CardContent>
                {data.topPerformers.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">{data.topPerformers.map((p, i) => (
                    <div key={p._id} className="flex justify-between text-sm">
                      <span>{i + 1}. {p.username}</span><Badge variant="default">{p.avgScore}/10</Badge>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><TrendingDown className="h-3.5 w-3.5" />Needs Improvement</CardTitle></CardHeader>
              <CardContent>
                {data.lowPerformers.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">{data.lowPerformers.map((p, i) => (
                    <div key={p._id} className="flex justify-between text-sm">
                      <span>{i + 1}. {p.username}</span><Badge variant="outline">{p.avgScore}/10</Badge>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Score Distribution</CardTitle></CardHeader>
            <CardContent>
              {Object.keys(data.scoreDistribution).length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                <div className="flex items-end gap-4 h-32">
                  {Object.entries(data.scoreDistribution).map(([range, count]) => {
                    const max = Math.max(...Object.values(data.scoreDistribution), 1);
                    return (
                      <div key={range} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-primary rounded-t" style={{ height: `${(count / max) * 100}%`, minHeight: count > 0 ? "8px" : "0px" }} />
                        <span className="text-xs text-muted-foreground">{range}</span>
                        <span className="text-xs font-medium">{count}</span>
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
