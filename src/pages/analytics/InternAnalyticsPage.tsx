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
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-40 rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-48 rounded-lg" />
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

      {/* Summary row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Days Completed" value={summary.daysCompleted} subtitle={`of ${summary.duration} days`} />
        <StatCard label="Overall Progress" value={`${summary.overallProgress}%`} icon={Flag} />
        <StatCard label="Attendance Rate" value={`${attendance.attendanceRate}%`} subtitle={`${attendance.daysPresent}/${attendance.workingDays} days`} icon={Clock} />
        <StatCard label="Current Streak" value={`${attendance.currentStreak}d`} subtitle={`Best: ${attendance.maxStreak}d`} icon={Flame} />
        <StatCard label="Marks Rank" value={marks.rank ? `#${marks.rank}` : "—"} subtitle={`of ${marks.totalPeers} peers`} icon={Trophy} />
      </div>

      {/* Attendance section */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Clock className="h-4 w-4" />Attendance</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><p className="text-muted-foreground">Total Check-ins</p><p className="font-semibold text-lg">{attendance.totalCheckIns}</p></div>
            <div><p className="text-muted-foreground">Total Hours</p><p className="font-semibold text-lg">{attendance.totalHoursWorked}h</p></div>
            <div><p className="text-muted-foreground">Avg Hours/Day</p><p className="font-semibold text-lg">{attendance.avgHoursPerDay}h</p></div>
            <div><p className="text-muted-foreground">Flagged</p><p className="font-semibold text-lg">{attendance.lateCount}</p></div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Leaves */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><CalendarDays className="h-4 w-4" />Leaves</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">Total days taken: <strong>{leaves.totalTaken}</strong> (in period: {leaves.inPeriod} requests)</p>
            {leaves.byType.length > 0 && (
              <div className="space-y-1">{leaves.byType.map((t) => (
                <div key={t.type} className="flex justify-between text-sm">
                  <span>{t.type.replace(/_/g, " ")}</span><span>{t.days} days</span>
                </div>
              ))}</div>
            )}
            {leaves.remainingBalance.length > 0 && (
              <>
                <p className="text-xs font-medium text-muted-foreground pt-2 border-t">Remaining Balance</p>
                <div className="space-y-1">{leaves.remainingBalance.map((b) => (
                  <div key={b.leaveType} className="flex justify-between text-sm">
                    <span>{b.leaveType.replace(/_/g, " ")}</span>
                    <span>{b.remaining}/{b.total}</span>
                  </div>
                ))}</div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Projects */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FolderKanban className="h-4 w-4" />Projects</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">Tasks: <strong>{projects.tasksCompleted}/{projects.totalTasks}</strong> ({projects.taskCompletionRate}% complete)</p>
            {projects.projects.length > 0 && (
              <div className="space-y-2">{projects.projects.map((p) => (
                <div key={p._id} className="flex justify-between text-sm items-center">
                  <span>{p.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{p.progress}%</span>
                    <Badge variant={p.status === "COMPLETED" ? "secondary" : "default"} className="text-xs">{p.status}</Badge>
                  </div>
                </div>
              ))}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Milestones */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Flag className="h-4 w-4" />Milestones</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>Phases: <strong>{milestones.completedPhases}/{milestones.totalPhases}</strong> completed</p>
            {milestones.currentPhase && <p>Current phase: <strong>{milestones.currentPhase.name}</strong></p>}
            <p>Checkpoints: {Object.entries(milestones.checkpointsByStatus).map(([s, c]) => (
              <span key={s} className="mr-3">{s}: <strong>{c}</strong></span>
            ))}</p>
            <p>Checklist: <strong>{milestones.dailyChecklistCompletion.completed}/{milestones.dailyChecklistCompletion.total}</strong> ({milestones.dailyChecklistCompletion.rate}%)</p>
          </CardContent>
        </Card>

        {/* Marks */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><GraduationCap className="h-4 w-4" />Marks</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">Overall average: <strong>{marks.overallAverage}/10</strong></p>
            {marks.scores.length > 0 && (
              <div className="space-y-2">{marks.scores.map((s) => (
                <div key={s.category} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{s.category.replace(/_/g, " ")}</span><span className="font-medium">{s.score}/10</span>
                  </div>
                  <div className="h-2 bg-muted rounded overflow-hidden">
                    <div className="h-full bg-primary rounded" style={{ width: `${s.score * 10}%` }} />
                  </div>
                </div>
              ))}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Timeline */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Recent Activity Timeline</CardTitle></CardHeader>
        <CardContent>
          {timeline.length === 0 ? <p className="text-sm text-muted-foreground">No activity in this period</p> : (
            <div className="space-y-2">{timeline.map((e, i) => (
              <div key={i} className="flex items-center gap-3 text-sm border-b last:border-0 pb-2">
                <Badge variant="outline" className="text-xs w-16 justify-center">{e.type}</Badge>
                <span className="flex-1">{e.detail}</span>
                <span className="text-xs text-muted-foreground">{new Date(e.time).toLocaleString()}</span>
              </div>
            ))}</div>
          )}
        </CardContent>
      </Card>
    </main>
  );
};

export default InternAnalyticsPage;
