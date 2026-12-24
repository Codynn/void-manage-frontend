import { Link, useParams } from "react-router-dom";
import { useGetUserById, useGetUserData } from "@/services/api/user.api";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User } from "lucide-react";
import { useGetLinksByInternId } from "@/services/api/link.api";
import {
  UserViewHeader,
  UserStatsCards,
  UserProgressOverview,
  UserWelcomePhotos,
  UserQuickInfo,
  UserMentorAssignment,
  UserAssignedProjects,
  UserAssignedLeaves,
  UserQuickLinks,
  UserViewSkeleton,
  UserDailyChecklist,
  MilestoneSection,
  UserAssignedContract,
  UserCertificates,
  UserAccountActions,
} from "@/components/user";

const UserViewPage = () => {
  const params = useParams();
  const { data: userData, isLoading } = useGetUserById(params.userId);
  const { data: currentUserData } = useGetUserData();
  const { data: linksList } = useGetLinksByInternId(userData?._id);

  const currentUserRole = currentUserData?.role;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getRoleColor = (role: string) => {
    switch (role.toUpperCase()) {
      case "ADMIN":
        return "bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/30 dark:text-purple-300";
      case "MENTOR":
        return "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300";
      case "INTERN":
        return "bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getUserInitials = (username: string) => {
    return username.slice(0, 2).toUpperCase();
  };

  if (isLoading) {
    return <UserViewSkeleton />;
  }

  if (!userData) {
    return (
      <main className="bg-gray-50 p-3 dark:bg-gray-900">
        <div className="">
          <div className="flex flex-col items-center justify-center py-16">
            <div className="max-w-sm rounded-lg bg-white p-8 text-center shadow dark:bg-gray-800 flex flex-row items-center justify-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                <User className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                User not found
              </h3>
              <p className="mb-6 text-sm text-gray-600 dark:text-gray-300">
                The user you're looking for doesn't exist or has been removed.
              </p>
              <Link
                to={`/${currentUserRole === "ADMIN" ? "admin/users" : "mentor/dashboard"}`}
              >
                <Button size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Users
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-gray-50 p-3 dark:bg-gray-900">
      <div className="space-y-4">
        {/* Header */}
        <UserViewHeader
          userData={userData}
          currentUserRole={currentUserRole}
          getUserInitials={getUserInitials}
          getRoleColor={getRoleColor}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          {/* Main Content - 3/4 width */}
          <div className="space-y-4 lg:col-span-3">
            {/* Stats Overview */}
            <UserStatsCards userData={userData} />

            {/* Daily Checklist */}
            <UserDailyChecklist userId={userData._id} />

            {/* Progress Details */}
            <UserProgressOverview userData={userData} />

            {/* Milestone Section */}
            <MilestoneSection userData={userData} />

            {/* Welcome Photos */}
            <UserWelcomePhotos
              userData={userData}
              currentUserRole={currentUserRole}
            />
          </div>

          {/* Sidebar - 1/4 width */}
          <div className="space-y-4">
            {/* Quick Info */}
            <UserQuickInfo userData={userData} formatDate={formatDate} />

            {/* Assigned Contract */}
            <UserAssignedContract
              userData={userData}
              currentUserRole={currentUserRole}
            />

            {/* Certificates */}
            <UserCertificates
              userData={userData}
              currentUserRole={currentUserRole}
            />

            {/* Account / Password */}
            <UserAccountActions
              userData={userData}
              currentUserRole={currentUserRole}
            />

            {/* Assigned Leaves */}

            {/* Mentor Assignment */}
            <UserMentorAssignment
              userData={userData}
              currentUserRole={currentUserRole}
              getUserInitials={getUserInitials}
            />

            {/* Assigned Projects */}
            <UserAssignedProjects userData={userData} />

            {/* Quick Links */}
            <UserQuickLinks linksList={linksList} userId={userData._id} />

            <UserAssignedLeaves userData={userData} />
          </div>
        </div>
      </div>
    </main>
  );
};

export default UserViewPage;
