import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import DataView from "../../components/home/DataView";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileText, Clock, Calendar, Camera, Award, UserCheck, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import InternLinkSection from "@/components/home/InternLinkSection";
import MyProjectsCard from "@/components/home/MyProjectsCard";
import OnboardingProgressWidget from "@/components/home/OnboardingProgressWidget";
import { UserDailyChecklist } from "@/components/user";
import { useUserDashboard } from "@/services/api/dashboard.api";
import { useGetMyAssignedProject } from "@/services/api/project.api";
import { useGetUserData } from "@/services/api/user.api";
import WelcomeModal from "../../components/home/WelcomeModal";

const InternDashboard = () => {
  const { data } = useUserDashboard();
  const { data: userData } = useGetUserData();
  const { data: projectsData } = useGetMyAssignedProject();
  const myProjects = projectsData?.data?.projects || [];
  const [showModal, setShowModal] = useState(false);
  const mentors = (userData?.mentors || []).filter((m: any) => typeof m === "object" && m?.username);

useEffect(() => {
  if (data?.firstLogin && !localStorage.getItem("welcomeModalDismissed")) {
    setShowModal(true);
  }
}, [data]);


  return (
    <div className="p-6 space-y-6">
      <Header />
      <DataView />

      <UserDailyChecklist />

      <MyProjectsCard projects={myProjects} rolePath="intern" />

      <OnboardingProgressWidget />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <UserCheck className="h-4 w-4" />
            {mentors.length <= 1 ? "Your Mentor" : "Your Mentors"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {mentors.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {mentors.map((mentor: any) => (
                <div key={mentor._id} className="flex items-center gap-3 rounded-lg border p-3 min-w-[200px]">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-blue-600 text-white text-sm">
                      {mentor.username?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{mentor.username}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                      <Mail className="h-3 w-3 shrink-0" />{mentor.email}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No mentor assigned yet. Contact your admin.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Quick Actions</CardTitle>
            <CardDescription className="text-muted-foreground">
              Administrative functions
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Link to="/intern/time-tracking" className="w-full">
              <Button
                variant="outline"
                className="border-border text-foreground w-full hover:bg-muted bg-transparent"
              >
                <FileText className="w-4 h-4 mr-2" />
                Check-In-Out
              </Button>
            </Link>
            <Link to="/intern/contract" className="w-full">
              <Button
                variant="outline"
                className="border-border text-foreground hover:bg-muted bg-transparent w-full"
              >
                <Clock className="w-4 h-4 mr-2" />
                Contract
              </Button>
            </Link>
            <Link to="/intern/leave" className="w-full">
              <Button
                variant="outline"
                className="border-border text-foreground w-full hover:bg-muted bg-transparent"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Leave Requests
              </Button>
            </Link>
            <Link to="/intern/welcome-photos" className="w-full">
              <Button
                variant="outline"
                className="border-border text-foreground hover:bg-muted bg-transparent w-full"
              >
                <Camera className="w-4 h-4 mr-2" />
                Welcome Photos
              </Button>
            </Link>
            <Link to="/intern/milestones" className="w-full">
              <Button
                variant="outline"
                className="border-border text-foreground hover:bg-muted bg-transparent w-full"
              >
                <Camera className="w-4 h-4 mr-2" />
                Milestones
              </Button>
            </Link>
            <Link to="/intern/certificates" className="w-full">
              <Button
                variant="outline"
                className="border-border text-foreground hover:bg-muted bg-transparent w-full"
              >
                <Award className="w-4 h-4 mr-2" />
                Certificates
              </Button>
            </Link>
          </CardContent>
        </Card>

        <InternLinkSection />
      </div>

      {showModal && <WelcomeModal onClose={() => { setShowModal(false); localStorage.setItem("welcomeModalDismissed", "true"); }} />}
    </div>
  );
};

export default InternDashboard;
