import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, TrendingUp, Clock } from "lucide-react";
import { useGetCollegeOverview, useGetMyStudents } from "@/services/api/collegeRep.api";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function CollegeRepDashboard() {
  const { data: overview } = useGetCollegeOverview();
  const [search, setSearch] = useState("");
  const { data: studentsData, isLoading } = useGetMyStudents(1, 50, search || undefined);
  const students = studentsData?.docs || [];

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">College Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.totalStudents ?? "—"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.avgProgress ?? "—"}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Hours Worked</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.totalHours ?? "—"}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Students</CardTitle>
          <Input
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mt-2 max-w-sm"
          />
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : students.length === 0 ? (
            <p className="text-muted-foreground">No students found.</p>
          ) : (
            <div className="space-y-3">
              {students.map((student: any) => (
                <Link
                  key={student._id}
                  to={`/college/student/${student._id}`}
                  className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={student.avatar} />
                    <AvatarFallback>
                      {student.username?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{student.username}</p>
                    <p className="text-sm text-muted-foreground truncate">{student.email}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">{student.totalWorkedHours?.toFixed(1) ?? 0}h</p>
                      <p className="text-xs text-muted-foreground">worked</p>
                    </div>
                    <div className="w-24">
                      <Progress value={student.overallProgress || 0} className="h-2" />
                      <p className="mt-1 text-xs text-center text-muted-foreground">
                        {student.overallProgress || 0}%
                      </p>
                    </div>
                    {student.currentPhase?.[0] && (
                      <Badge variant="outline">{student.currentPhase[0].name}</Badge>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
