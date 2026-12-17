import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, Users } from "lucide-react";
import { useGetUserData } from "@/services/api/user.api";
import AddUserDialog from "./AddUserDialog";
import type { IUserData } from "@/types/user.type";

interface UserTableProps {
  usersList: IUserData[];
  isLoading: boolean;
}

const getRoleBadgeClass = (role: string) => {
  switch (role.toUpperCase()) {
    case "ADMIN":
      return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
    case "MENTOR":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    case "INTERN":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    case "COLLEGE_REP":
      return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";
  }
};

const UserTable = ({ usersList, isLoading }: UserTableProps) => {
  const { data: userData } = useGetUserData();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-muted rounded h-10" />
          </div>
        ))}
      </div>
    );
  }

  if (usersList.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">No users found</h3>
        <p className="text-muted-foreground mb-3">There are no users in this category yet.</p>
        <AddUserDialog />
      </div>
    );
  }

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const getCollegeName = (college: IUserData["college"]) => {
    if (!college) return "—";
    if (typeof college === "string") return college;
    return college.shortName || college.name;
  };

  const getCurrentPhase = (phases: IUserData["currentPhase"]) => {
    if (!phases || phases.length === 0) return "—";
    const active = phases.find((p) => !p.isCompleted);
    return active?.name || phases[0]?.name || "—";
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>College</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead>Hours</TableHead>
            <TableHead>Phase</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {usersList.map((user) => (
            <TableRow key={user._id}>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                    {user.username?.slice(0, 2).toUpperCase()}
                  </div>
                  {user.username}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{user.email}</TableCell>
              <TableCell>
                <Badge className={`px-1.5 py-0 text-[10px] font-medium border-0 ${getRoleBadgeClass(user.role)}`}>
                  {user.role}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">{getCollegeName(user.college)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-16 rounded-full bg-muted">
                    <div
                      className="h-1.5 rounded-full bg-primary"
                      style={{ width: `${Math.min(user.overallProgress, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{user.overallProgress}%</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {Number.isInteger(user.totalWorkedHours)
                  ? user.totalWorkedHours
                  : user.totalWorkedHours.toFixed(1)}h
              </TableCell>
              <TableCell className="text-muted-foreground">{getCurrentPhase(user.currentPhase)}</TableCell>
              <TableCell className="text-muted-foreground">{formatDate(user.startDate)}</TableCell>
              <TableCell className="text-right">
                <Link
                  to={
                    userData?.role === "ADMIN"
                      ? `${user._id}`
                      : `/mentor/user/${user._id}`
                  }
                >
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default UserTable;
