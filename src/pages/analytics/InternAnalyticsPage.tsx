import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import StatCard from "@/components/analytics/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternAnalytics } from "@/services/api/analytics.api";
import type { AnalyticsQuery } from "@/types/analytics.type";
import { Clock, CalendarDays, FolderKanban, Flag, GraduationCap, Flame, Trophy, ArrowLeft } from "lucide-react";

const InternAnalyticsPage = () => {
  const { internId } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState<AnalyticsQuery>({ range: "last_30_days" });
  const { data, isLoading } = useInternAnalytics(internId!, query);

  if (isLoading) return (
    <main className="p-6 space-y-6">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-32 rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-40 rounded-lg" />
        <Skeleton className="h-40 rounded-lg" />
      </div>
    </main>
  );

  if (!data) return (
    <main className="p-6 space-y-4">
      <p className="text-muted-foreground">Intern not found</p>
      <Button variant="outline" onClick={() => navigate(-1)} className="gap-2">
        <ArrowLeft className="h-4 w-4" />Go Back
      </Button>
    </main>
  );

  const { summary, attendance, leaves, projects, milestones, marks, timeline } = data;
  const collegeName = typeof summary.college === "object" ? summary.college?.name : null;
  const batchName = typeof summary.batch === "object" ? summary.batch?.name : null;
  const deptName = typeof summary.department === "object" ? summary.department?.name : null;

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title={`${summary.username}'s Performance`} description={[collegeName, batchName, deptName].filter(Boolean).join(" · ") || "Intern analytics"} link="/admin/users" />
      <AnalyticsFilters query={query} onChange={setQuery} showEntityFilters={false} />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
        <StatCard label="Days Completed" value={summary.daysCompleted} subtitle={`of ${summary.duration} days`} />
        <StatCard label="Overall Progress" value={`${summary.overallProgress}%`} icon={Flag} />
        <StatCard label="Attendance Rate" value={`${attendance.attendanceRate}%`} subtitle={`${attendance.daysPresent}/${attendance.workingDays} days`} icon={Clock} />
        <StatCard label="Current Streak" value={`${attendance.currentStreak}d`} subtitle={`Best: ${attendance.maxStreak}d`} icon={Flame} />
        <StatCard label="Marks Rank" value={marks.rank ? `#${marks.rank}` : "—"} subtitle={`of ${marks.totalPeers} peers`} icon={Trophy} />
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Clock className="h-3.5 w-3.5" />Attendance</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><p className="text-xs text-muted-foreground">Total Check-ins</p><p className="font-semibold text-lg tabular-nums">{attendance.totalCheckIns}</p></div>
            <div><p className="text-xs text-muted-foreground">Total Hours</p><p className="font-semibold text-lg tabular-nums">{attendance.totalHoursWorked}h</p></div>
            <div><p className="text-xs text-muted-foreground">Avg Hours/Day</p><p className="font-semibold text-lg tabular-nums">{attendance.avgHoursPerDay}h</p></div>
            <div><p className="text-xs text-muted-foreground">Flagged</p><p className="font-semibold text-lg tabular-nums">{attendance.lateCount}</p></div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5" />Leaves</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">Total days taken: <strong>{leaves.totalTaken}</strong> <span className="text-muted-foreground">(in period: {leaves.inPeriod} requests)</span></p>
            {leaves.byType.length > 0 && (
              <div className="space-y-1">{leaves.byType.map((t) => (
                <div key={t.type} className="flex justify-between text-sm">
                  <span>{t.type.replace(/_/g, " ")}</span><span className="tabular-nums">{t.days} days</span>
                </div>
              ))}</div>
            )}
            {leaves.remainingBalance.length > 0 && (
              <div className="border-t pt-3">
                <h4 className="text-xs font-medium text-muted-foreground mb-2">Remaining Balance</h4>
                <div className="space-y-1">{leaves.remainingBalance.map((b) => (
                  <div key={b.leaveType} className="flex justify-between text-sm">
                    <span>{b.leaveType.replace(/_/g, " ")}</span>
                    <span className="tabular-nums">{b.remaining}/{b.total}</span>
                  </div>
                ))}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FolderKanban className="h-3.5 w-3.5" />Projects</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">Tasks: <strong>{projects.tasksCompleted}/{projects.totalTasks}</strong> <span className="text-muted-foreground">({projects.taskCompletionRate}% complete)</span></p>
            {projects.projects.length > 0 && (
              <div className="space-y-1.5">{projects.projects.map((p) => (
                <div key={p._id} className="flex justify-between text-sm items-center py-1 rounded px-1 hover:bg-muted/50 transition-colors">
                  <span>{p.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground tabular-nums">{p.progress}%</span>
                    <Badge variant={p.status === "COMPLETED" ? "secondary" : "default"} className="text-xs">{p.status}</Badge>
                  </div>
                </div>
              ))}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Flag className="h-3.5 w-3.5" />Milestones</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Phases</span><span className="font-medium tabular-nums">{milestones.completedPhases}/{milestones.totalPhases} completed</span></div>
              {milestones.currentPhase && <div className="flex justify-between"><span className="text-muted-foreground">Current</span><span className="font-medium">{milestones.currentPhase.name}</span></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Checklist</span><span className="font-medium tabular-nums">{milestones.dailyChecklistCompletion.completed}/{milestones.dailyChecklistCompletion.total} ({milestones.dailyChecklistCompletion.rate}%)</span></div>
              {Object.keys(milestones.checkpointsByStatus).length > 0 && (
                <div className="border-t pt-2 mt-2">
                  <h4 className="text-xs font-medium text-muted-foreground mb-1.5">Checkpoints</h4>
                  <div className="flex gap-4">{Object.entries(milestones.checkpointsByStatus).map(([s, c]) => (
                    <span key={s} className="text-sm">{s}: <strong className="tabular-nums">{c}</strong></span>
                  ))}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><GraduationCap className="h-3.5 w-3.5" />Marks</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">Overall average: <strong className="tabular-nums">{marks.overallAverage}/10</strong></p>
            {marks.scores.length > 0 && (
              <div className="space-y-2.5">{marks.scores.map((s) => (
                <div key={s.category} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{s.category.replace(/_/g, " ")}</span><span className="font-medium tabular-nums">{s.score}/10</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${s.score * 10}%` }} />
                  </div>
                </div>
              ))}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Recent Activity</CardTitle></CardHeader>
        <CardContent>
          {timeline.length === 0 ? <p className="text-sm text-muted-foreground">No activity in this period</p> : (
            <div className="space-y-0">{timeline.map((e, i) => (
              <div key={i} className="flex items-center gap-3 text-sm py-2.5 rounded-md px-2 odd:bg-muted/30 transition-colors hover:bg-muted/50">
                <Badge variant="outline" className="text-xs w-16 justify-center shrink-0">{e.type}</Badge>
                <span className="flex-1 truncate">{e.detail}</span>
                <span className="text-xs text-muted-foreground shrink-0">{new Date(e.time).toLocaleString()}</span>
              </div>
            ))}</div>
          )}
        </CardContent>
      </Card>
    </main>
  );
};

export default InternAnalyticsPage;
