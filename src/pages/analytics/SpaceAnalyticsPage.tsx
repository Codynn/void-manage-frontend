import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Spaces" value={data.totalSpaces} icon={DoorOpen} />
            <StatCard label="Total Allocations" value={data.totalAllocations} icon={Calendar} />
            <StatCard label="Occupancy Rate" value={`${data.occupancyRate}%`} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Allocations by Status</CardTitle></CardHeader>
              <CardContent>
                {Object.keys(data.byStatus).length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">{Object.entries(data.byStatus).map(([status, count]) => (
                    <div key={status} className="flex justify-between text-sm">
                      <span>{status}</span><Badge variant="secondary">{count}</Badge>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Most Used Spaces</CardTitle></CardHeader>
              <CardContent>
                {data.mostUsedSpaces.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">{data.mostUsedSpaces.map((s, i) => (
                    <div key={s._id} className="flex justify-between text-sm">
                      <span>{i + 1}. {s.name}</span><span className="text-muted-foreground">{s.count} bookings</span>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Peak Hours</CardTitle></CardHeader>
              <CardContent>
                {data.peakHours.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-1">{data.peakHours.map((h) => (
                    <div key={h.hour} className="flex justify-between text-sm">
                      <span>{h.hour}:00</span>
                      <div className="flex items-center gap-2">
                        <div className="h-2 bg-primary rounded" style={{ width: `${Math.min(h.count * 10, 100)}px` }} />
                        <span className="text-muted-foreground text-xs">{h.count}</span>
                      </div>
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

export default SpaceAnalyticsPage;
