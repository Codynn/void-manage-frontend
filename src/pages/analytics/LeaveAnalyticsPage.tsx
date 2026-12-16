import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLeaveAnalytics } from "@/services/api/analytics.api";
import type { AnalyticsQuery } from "@/types/analytics.type";
import { CalendarDays, Clock, AlertCircle } from "lucide-react";
import AnalyticsSubNav from "@/components/analytics/AnalyticsSubNav";
import { Skeleton } from "@/components/ui/skeleton";

const LeaveAnalyticsPage = () => {
  const [query, setQuery] = useState<AnalyticsQuery>({ range: "this_month" });
  const { data, isLoading } = useLeaveAnalytics(query);

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title="Leave Analytics" description="Leave request patterns and usage insights" link="/admin/analytics" />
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
            <StatCard label="Total Requests" value={data.totalRequests} icon={CalendarDays} />
            <StatCard label="Pending" value={data.pendingCount} icon={AlertCircle} />
            <StatCard label="Days Taken" value={data.totalDaysTaken} subtitle={`Avg ${data.avgLeaveDaysPerIntern} days/intern`} icon={Clock} />
            <StatCard label="Approved" value={data.byStatus.approved} subtitle={`Rejected: ${data.byStatus.rejected}`} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Distribution</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 sm:divide-x">
                  <div className="sm:pr-6 pb-4 sm:pb-0">
                    <h4 className="text-xs font-medium text-muted-foreground mb-2">By Status</h4>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-sm"><span>Pending</span><span className="font-medium tabular-nums">{data.byStatus.pending}</span></div>
                      <div className="flex justify-between text-sm"><span>Approved</span><span className="font-medium tabular-nums">{data.byStatus.approved}</span></div>
                      <div className="flex justify-between text-sm"><span>Rejected</span><span className="font-medium tabular-nums">{data.byStatus.rejected}</span></div>
                    </div>
                  </div>
                  <div className="sm:pl-6">
                    <h4 className="text-xs font-medium text-muted-foreground mb-2">By Type</h4>
                    {data.byType.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                      <div className="space-y-1.5">{data.byType.map((t) => (
                        <div key={t.type} className="flex justify-between text-sm">
                          <span>{t.type.replace(/_/g, " ")}</span><span className="font-medium tabular-nums">{t.count}</span>
                        </div>
                      ))}</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Top Leave Takers</CardTitle></CardHeader>
              <CardContent>
                {data.topLeaveUsers.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-1.5">{data.topLeaveUsers.map((u, i) => (
                    <div key={u._id} className="flex justify-between text-sm py-1 rounded px-1 hover:bg-muted/50 transition-colors">
                      <span>{i + 1}. {u.username}</span><span className="text-muted-foreground tabular-nums">{u.totalDays} days</span>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Monthly Trend</CardTitle></CardHeader>
            <CardContent>
              {data.monthlyTrend.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 pr-4 font-medium">Month</th><th className="pb-2 pr-4 font-medium">Requests</th><th className="pb-2 font-medium">Approved Days</th>
                    </tr></thead>
                    <tbody>{data.monthlyTrend.map((m) => (
                      <tr key={m.month} className="border-b last:border-0 transition-colors hover:bg-muted/50">
                        <td className="py-2 pr-4">{m.month}</td><td className="py-2 pr-4 tabular-nums">{m.requests}</td><td className="py-2 tabular-nums">{m.approvedDays}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
};

export default LeaveAnalyticsPage;
