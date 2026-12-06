import { useState } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Requests" value={data.totalRequests} icon={CalendarDays} />
            <StatCard label="Pending" value={data.pendingCount} icon={AlertCircle} />
            <StatCard label="Days Taken" value={data.totalDaysTaken} subtitle={`Avg ${data.avgLeaveDaysPerIntern} days/intern`} icon={Clock} />
            <StatCard label="Approved" value={data.byStatus.approved} subtitle={`Rejected: ${data.byStatus.rejected}`} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">By Status</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm"><span>Pending</span><Badge variant="outline">{data.byStatus.pending}</Badge></div>
                <div className="flex justify-between text-sm"><span>Approved</span><Badge variant="default">{data.byStatus.approved}</Badge></div>
                <div className="flex justify-between text-sm"><span>Rejected</span><Badge variant="destructive">{data.byStatus.rejected}</Badge></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">By Leave Type</CardTitle></CardHeader>
              <CardContent>
                {data.byType.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">{data.byType.map((t) => (
                    <div key={t.type} className="flex justify-between text-sm">
                      <span>{t.type.replace(/_/g, " ")}</span><Badge variant="secondary">{t.count}</Badge>
                    </div>
                  ))}</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Top Leave Takers</CardTitle></CardHeader>
              <CardContent>
                {data.topLeaveUsers.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
                  <div className="space-y-2">{data.topLeaveUsers.map((u, i) => (
                    <div key={u._id} className="flex justify-between text-sm">
                      <span>{i + 1}. {u.username}</span><span className="text-muted-foreground">{u.totalDays} days</span>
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
                      <th className="pb-2 pr-4">Month</th><th className="pb-2 pr-4">Requests</th><th className="pb-2">Approved Days</th>
                    </tr></thead>
                    <tbody>{data.monthlyTrend.map((m) => (
                      <tr key={m.month} className="border-b last:border-0">
                        <td className="py-1.5 pr-4">{m.month}</td><td className="py-1.5 pr-4">{m.requests}</td><td className="py-1.5">{m.approvedDays}</td>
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
