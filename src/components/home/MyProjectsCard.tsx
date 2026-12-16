import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, FolderOpen } from "lucide-react";
import { Link } from "react-router-dom";

interface MyProjectsCardProps {
  projects: any[];
  rolePath: string; // e.g. "intern" | "mentor"
}

const MyProjectsCard = ({ projects, rolePath }: MyProjectsCardProps) => {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Briefcase className="h-4 w-4" />
          My Projects
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Projects you're assigned to
        </CardDescription>
      </CardHeader>
      <CardContent>
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <FolderOpen className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No projects assigned yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {projects.map((project: any) => (
              <Link
                key={project._id}
                to={`/${rolePath}/project/${project._id}`}
                className="flex items-center justify-between gap-2 rounded-md border border-border p-3 transition-colors hover:bg-muted"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{project.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{project.type}</p>
                </div>
                <Badge variant="outline" className="shrink-0 text-xs capitalize">
                  {project.status?.replace("_", " ")}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MyProjectsCard;
