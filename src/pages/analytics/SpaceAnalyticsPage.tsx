import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSpaceAnalytics } from "@/services/api/analytics.api";
import type { AnalyticsQuery } from "@/types/analytics.type";
import { DoorOpen, Calendar } from "lucide-react";
import AnalyticsSubNav from "@/components/analytics/AnalyticsSubNav";
import { Skeleton } from "@/components/ui/skeleton";

const SpaceAnalyticsPage = () => {
  const [query, setQuery] = useState<AnalyticsQuery>({ range: "this_week" });
  const { data, isLoading } = useSpaceAnalytics(query);

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title="Space Analytics" description="Space occupancy and usage patterns" link="/admin/analytics" />
      <AnalyticsSubNav />
      <AnalyticsFilters query={query} onChange={setQuery} />

      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard label="Total Spaces" value={data.totalSpaces} icon={DoorOpen} />
            <StatCard label="Total Allocations" value={data.totalAllocations} icon={Calendar} />
            <StatCard label="Occupancy Rate" value={`${data.occupancyRate}%`} />
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Details</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x">
                <div className="md:pr-6 pb-4 md:pb-0">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">By Status</h4>
                  {Object.keys(data.byStatus).length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                    <div className="space-y-1.5">{Object.entries(data.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between text-sm">
                        <span>{status}</span><span className="font-medium tabular-nums">{count}</span>
                      </div>
                    ))}</div>
                  )}
                </div>
                <div className="md:px-6 pb-4 md:pb-0">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Most Used</h4>
                  {data.mostUsedSpaces.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                    <div className="space-y-1.5">{data.mostUsedSpaces.map((s, i) => (
                      <div key={s._id} className="flex justify-between text-sm">
                        <span>{i + 1}. {s.name}</span><span className="text-muted-foreground tabular-nums">{s.count}</span>
                      </div>
                    ))}</div>
                  )}
                </div>
                <div className="md:pl-6">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Peak Hours</h4>
                  {data.peakHours.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                    <div className="space-y-1">{data.peakHours.map((h) => (
                      <div key={h.hour} className="flex items-center gap-2 text-sm">
                        <span className="w-10 tabular-nums text-muted-foreground">{h.hour}:00</span>
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(h.count * 10, 100)}%` }} />
                        </div>
                        <span className="text-xs font-medium tabular-nums w-6 text-right">{h.count}</span>
                      </div>
                    ))}</div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
};

export default SpaceAnalyticsPage;
