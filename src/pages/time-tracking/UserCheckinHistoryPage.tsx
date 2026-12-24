import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { format, startOfWeek, endOfWeek, addWeeks, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Clock, LogIn, LogOut, Flag } from "lucide-react";
import TitleHeader from "@/components/layout/TitleHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetCheckInHistory } from "@/services/api/time.api";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const UserCheckinHistoryPage = () => {
  const { username } = useParams<{ username: string }>();
  const [weekOffset, setWeekOffset] = useState(0);

  const weekStart = useMemo(() => {
    const base = addWeeks(new Date(), weekOffset);
    return startOfWeek(base, { weekStartsOn: 0 });
  }, [weekOffset]);

  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 0 });

  const { data, isLoading } = useGetCheckInHistory(
    username || "",
    format(weekStart, "yyyy-MM-dd"),
    format(weekEnd, "yyyy-MM-dd")
  );

  const sessions = data?.data || [];
  const userInfo = data?.user;

  const sessionsByDay = useMemo(() => {
    const map: Record<string, typeof sessions> = {};
    for (const day of DAYS) map[day] = [];
    for (const s of sessions) {
      const dayIdx = new Date(s.checkInTime).getDay();
      map[DAYS[dayIdx]].push(s);
    }
    return map;
  }, [sessions]);

  const totalHours = sessions.reduce((sum: number, s: any) => sum + (s.totalHours || 0), 0);

  return (
    <main className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <TitleHeader
          title={userInfo?.username || username || "User"}
          description="Weekly check-in history"
          link="/admin/timesheets"
        />
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-base px-3 py-1">
            <Clock className="h-4 w-4 mr-1.5" />
            {totalHours.toFixed(1)}h this week
          </Badge>
        </div>
      </div>

      {/* Week navigation */}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setWeekOffset((w) => w - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium px-2">
          {format(weekStart, "MMM d")} – {format(weekEnd, "MMM d, yyyy")}
        </span>
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setWeekOffset((w) => w + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8" onClick={() => setWeekOffset(0)}>
          This week
        </Button>
      </div>

      {/* Days */}
      {isLoading ? (
        <div className="flex items-center justify-center h-40 text-muted-foreground">Loading...</div>
      ) : (
        <div className="space-y-3">
          {DAYS.map((day, dayIdx) => {
            const daySessions = sessionsByDay[day];
            const dateOfDay = format(addWeeks(weekStart, 0).getTime() + dayIdx * 86400000 > 0
              ? new Date(weekStart.getTime() + dayIdx * 86400000)
              : weekStart, "MMM d");
            const dayDate = new Date(weekStart.getTime() + dayIdx * 86400000);
            const isToday = format(new Date(), "yyyy-MM-dd") === format(dayDate, "yyyy-MM-dd");
            const dayTotal = daySessions.reduce((s: number, e: any) => s + (e.totalHours || 0), 0);

            return (
              <Card key={day} className={isToday ? "border-primary/40 bg-primary/5" : ""}>
                <CardContent className="py-3 px-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{day}</span>
                      <span className="text-xs text-muted-foreground">{format(dayDate, "MMM d")}</span>
                      {isToday && <Badge variant="default" className="text-[10px] h-5">Today</Badge>}
                    </div>
                    {daySessions.length > 0 && (
                      <Badge variant="outline" className="text-xs">{dayTotal.toFixed(1)}h</Badge>
                    )}
                  </div>

                  {daySessions.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No check-ins</p>
                  ) : (
                    <div className="space-y-1.5">
                      {daySessions.map((session: any) => (
                        <div key={session._id} className="flex items-center gap-3 text-sm">
                          <div className="flex items-center gap-1 text-green-600">
                            <LogIn className="h-3 w-3" />
                            <span className="font-mono text-xs">
                              {format(new Date(session.checkInTime), "hh:mm a")}
                            </span>
                          </div>
                          <span className="text-muted-foreground">→</span>
                          <div className="flex items-center gap-1 text-red-500">
                            <LogOut className="h-3 w-3" />
                            <span className="font-mono text-xs">
                              {session.checkOutTime
                                ? format(new Date(session.checkOutTime), "hh:mm a")
                                : "Active"}
                            </span>
                          </div>
                          {session.totalHours != null && (
                            <span className="text-xs text-muted-foreground ml-auto">
                              {session.totalHours.toFixed(1)}h
                            </span>
                          )}
                          {session.flagged && (
                            <Flag className="h-3 w-3 text-amber-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default UserCheckinHistoryPage;
