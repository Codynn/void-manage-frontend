import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Eye,
  Clock,
  Calendar,
  Mail,
  LoaderCircle,
  Archive,
  GraduationCap,
  UserCheck,
  Layers,
} from "lucide-react";
import { useDeleteUser, useGetUserData } from "@/services/api/user.api";
import type { IUserData } from "@/types/user.type";

interface UserCardProps {
  user: IUserData;
  showDeleteOption?: boolean;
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

const getCollegeName = (college: IUserData["college"]) => {
  if (!college) return null;
  if (typeof college === "string") return college;
  return college.shortName || college.name;
};

const getMentorName = (mentors: IUserData["mentors"]) => {
  if (!mentors || mentors.length === 0) return null;
  const first = mentors[0];
  if (typeof first === "string") return first;
  return first.username;
};

const getCurrentPhase = (phases: IUserData["currentPhase"]) => {
  if (!phases || phases.length === 0) return null;
  const active = phases.find((p) => !p.isCompleted);
  return active?.name || phases[0]?.name;
};

const UserCard = ({ user, showDeleteOption: _showDeleteOption = false }: UserCardProps) => {
  const { data: userData } = useGetUserData();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const deleteUserMutation = useDeleteUser();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleDelete = async () => {
    try {
      await deleteUserMutation.mutateAsync(user._id);
      setDeleteDialogOpen(false);
    } catch {}
  };

  const collegeName = getCollegeName(user.college);
  const mentorName = getMentorName(user.mentors);
  const currentPhase = getCurrentPhase(user.currentPhase);
  const hoursDisplay = Number.isInteger(user.totalWorkedHours)
    ? user.totalWorkedHours
    : user.totalWorkedHours.toFixed(1);

  return (
    <>
      <Link
        to={
          userData?.role === "ADMIN" ? `${user._id}` : `/mentor/user/${user._id}`
        }
      >
        <Card className="cursor-pointer border bg-card transition-all duration-200 hover:shadow-md hover:border-primary/20">
          <CardContent className="p-4 space-y-3">
            {/* Header: Avatar + Name + Role */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">
                {user?.username?.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {user.username}
                  </h3>
                  <Badge className={`shrink-0 px-1.5 py-0 text-[10px] font-medium border-0 ${getRoleBadgeClass(user.role)}`}>
                    {user.role}
                  </Badge>
                </div>
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <Mail className="h-3 w-3 shrink-0" />
                  {user.email}
                </p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium text-foreground">{user.overallProgress}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted">
                <div
                  className="h-1.5 rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${Math.min(user.overallProgress, 100)}%` }}
                />
              </div>
            </div>

            {/* Metadata grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {collegeName && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <GraduationCap className="h-3 w-3 shrink-0" />
                  <span className="truncate">{collegeName}</span>
                </div>
              )}
              {currentPhase && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Layers className="h-3 w-3 shrink-0" />
                  <span className="truncate">{currentPhase}</span>
                </div>
              )}
              {mentorName && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <UserCheck className="h-3 w-3 shrink-0" />
                  <span className="truncate">{mentorName}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-3 w-3 shrink-0" />
                <span>{hoursDisplay}h worked</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-3 w-3 shrink-0" />
                <span>{formatDate(user.startDate)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 h-7 text-xs"
              >
                <Eye className="mr-1 h-3 w-3" />
                View
              </Button>
              {userData?.role === "ADMIN" && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDeleteDialogOpen(true);
                  }}
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                >
                  <Archive className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Archive User</DialogTitle>
            <DialogDescription>
              Are you sure you want to archive {user.username}? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteUserMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteUserMutation.isPending}
            >
              {deleteUserMutation.isPending ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Archiving...
                </>
              ) : (
                "Archive User"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UserCard;
