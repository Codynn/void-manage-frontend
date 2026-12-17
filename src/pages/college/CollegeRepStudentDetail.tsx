import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  useGetStudentDetail,
  useGetStudentProjects,
  useGetStudentTasks,
} from "@/services/api/collegeRep.api";

export default function CollegeRepStudentDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: student, isLoading } = useGetStudentDetail(id);
  const { data: projectsData } = useGetStudentProjects(id);
  const { data: tasksData } = useGetStudentTasks(id);

  if (isLoading) return <p className="p-6 text-muted-foreground">Loading...</p>;
  if (!student) return <p className="p-6 text-muted-foreground">Student not found.</p>;

  const projects = projectsData?.projects || [];
  const tasks = tasksData?.tasks || [];

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardContent className="flex items-center gap-4 pt-6">
          <Avatar className="h-16 w-16">
            <AvatarImage src={student.avatar} />
            <AvatarFallback>{student.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{student.username}</h1>
            <p className="text-muted-foreground">{student.email}</p>
            {student.college && (
              <p className="text-sm text-muted-foreground">{student.college.name}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">{student.totalWorkedHours?.toFixed(1) ?? 0}h</p>
            <p className="text-sm text-muted-foreground">total hours</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={student.overallProgress || 0} className="h-3" />
            <p className="mt-2 text-sm text-muted-foreground">
              {student.overallProgress || 0}% complete · {student.daysCompleted || 0} days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current Phase</CardTitle>
          </CardHeader>
          <CardContent>
            {student.currentPhase?.length > 0 ? (
              <div>
                <p className="font-medium">{student.currentPhase[0].name}</p>
                {student.currentPhase[0].description && (
                  <p className="text-sm text-muted-foreground">{student.currentPhase[0].description}</p>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">No phase assigned</p>
            )}
          </CardContent>
        </Card>
      </div>

      {student.mentors?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Mentors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {student.mentors.map((mentor: any) => (
                <div key={mentor._id} className="flex items-center gap-3 rounded-lg border p-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{mentor.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{mentor.username}</p>
                    <p className="text-sm text-muted-foreground">
                      {mentor.email}
                      {mentor.phoneNumber && ` · ${mentor.phoneNumber}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Projects ({projects.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {projects.length === 0 ? (
            <p className="text-muted-foreground">No projects assigned.</p>
          ) : (
            <div className="space-y-2">
              {projects.map((p: any) => (
                <div key={p._id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">{p.title}</p>
                    {p.description && (
                      <p className="text-sm text-muted-foreground line-clamp-1">{p.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {p.type && <Badge variant="outline">{p.type}</Badge>}
                    {p.status && <Badge variant="secondary">{p.status}</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tasks ({tasks.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-muted-foreground">No tasks assigned.</p>
          ) : (
            <div className="space-y-2">
              {tasks.map((t: any) => (
                <div key={t._id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">{t.title}</p>
                    {t.project && (
                      <p className="text-sm text-muted-foreground">{t.project.title}</p>
                    )}
                  </div>
                  <Badge
                    variant={
                      t.status === "completed" ? "default" :
                      t.status === "in_progress" ? "secondary" :
                      t.status === "blocked" ? "destructive" : "outline"
                    }
                  >
                    {t.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
