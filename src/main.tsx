import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";

import "./index.css";
import App from "./App.tsx";
import { LoginPage } from "./pages/auth/LoginPage.tsx";
import RootLayout from "./components/layout/RootLayout.tsx";
import AdminDashboard from "./pages/home/AdminDashboard.tsx";
import AdminLeavePage from "./pages/leave/AdminLeavePage.tsx";
import LeaveLayout from "./components/layout/LeaveLayout.tsx";
import AdminProjectPage from "./pages/project/AdminProjectPage.tsx";
import CreateProject from "./pages/project/CreateProject.tsx";
import AdminViewProject from "./pages/project/AdminViewProject.tsx";
import DashboardLayout from "./components/layout/DashboardLayout.tsx";
import CreateTemplate from "./pages/contract/CreateTemplate.tsx";
import UsersPage from "./pages/user/UsersPage.tsx";
import UserViewPage from "./pages/user/UserViewPage.tsx";
import InternDashboard from "./pages/home/InternDashboard.tsx";
import InternTimePage from "./pages/time-tracking/InternTimePage.tsx";
import WelcomePhotos from "./pages/welcome/WelcomePhotos.tsx";
import InternContractPage from "./pages/contract/InternContractPage.tsx";
import InternLeavePage from "./pages/leave/InternLeavePage.tsx";
import MentorDashboard from "./pages/home/MentorDashboard.tsx";
import CreateTemplatePage from "./pages/milestone/CreateTemplatePage.tsx";
import TemplatesListPage from "./pages/milestone/TemplatesListPage.tsx";
import TemplateViewPage from "./pages/milestone/TemplateViewPage.tsx";
import InternMileStone from "./pages/milestone/InternMileStone.tsx";
import AdminTimeHistoryPage from "./pages/time-tracking/AdminTimeHistoryPage.tsx";
import AdminMilestone from "./pages/milestone/AdminMilestone.tsx";
import DailyChecklistPage from "./pages/milestone/DailyChecklistPage.tsx";
import CreateTaskPage from "./pages/milestone/CreateTaskPage.tsx";
import EditTaskPage from "./pages/milestone/EditTaskPage.tsx";
import AssignTaskPage from "@/pages/milestone/AssignTaskPage";
import MentorIndividualAssignment from "./pages/milestone/MentorIndividualAssignment.tsx";
import AdminTimesheetPage from "./pages/time-tracking/AdminTimesheetPage.tsx";
import UserCheckinHistoryPage from "./pages/time-tracking/UserCheckinHistoryPage.tsx";
import DepartmentsPage from "./pages/department/DepartmentsPage.tsx";
import DepartmentDetailPage from "./pages/department/DepartmentDetailPage.tsx";
import RoleTemplatesMatrixPage from "./pages/department/RoleTemplatesMatrixPage.tsx";
import MarksPage from "./pages/marks/MarksPage.tsx";
import AdminWorkingHoursRequestsPage from "./pages/time-tracking/AdminWorkingHoursRequestsPage.tsx";
import AdminDocumentsPage from "./pages/documents/AdminDocumentsPage.tsx";
import CreateCertificateTemplate from "./pages/certificate/CreateCertificateTemplate.tsx";
import InternCertificatesPage from "./pages/certificate/InternCertificatesPage.tsx";
import TemplatesPage from "./pages/templates/TemplatesPage.tsx";
import SpaceCalendarPage from "./pages/space/SpaceCalendarPage.tsx";
import LeavePoliciesPage from "./pages/leave/LeavePoliciesPage.tsx";
import CollegesPage from "./pages/college/CollegesPage.tsx";
import CollegeDetailPage from "./pages/college/CollegeDetailPage.tsx";
import BatchesPage from "./pages/batch/BatchesPage.tsx";
import BatchDetailPage from "./pages/batch/BatchDetailPage.tsx";
import OverviewAnalyticsPage from "./pages/analytics/OverviewAnalyticsPage.tsx";
import AttendanceAnalyticsPage from "./pages/analytics/AttendanceAnalyticsPage.tsx";
import LeaveAnalyticsPage from "./pages/analytics/LeaveAnalyticsPage.tsx";
import ProjectAnalyticsPage from "./pages/analytics/ProjectAnalyticsPage.tsx";
import MilestoneAnalyticsPage from "./pages/analytics/MilestoneAnalyticsPage.tsx";
import SpaceAnalyticsPage from "./pages/analytics/SpaceAnalyticsPage.tsx";
import MarksAnalyticsPage from "./pages/analytics/MarksAnalyticsPage.tsx";
import InternAnalyticsPage from "./pages/analytics/InternAnalyticsPage.tsx";
import AdminsPage from "./pages/admin/AdminsPage.tsx";
import CollegeRepDashboard from "./pages/home/CollegeRepDashboard.tsx";
import CollegeRepStudentDetail from "./pages/college/CollegeRepStudentDetail.tsx";

const router = createBrowserRouter([
  {
    path: "",
    element: <RootLayout />,
    children: [
      {
        path: "",
        element: <App />,
      },
      {
        path: "auth",
        children: [
          {
            path: "login",
            element: <LoginPage />,
          },
        ],
      },
      {
        path: "admin",
        element: <DashboardLayout allowedRoles={["ADMIN"]} />,
        children: [
          {
            path: "dashboard",
            element: <AdminDashboard />,
          },
          {
            path: "leave",
            element: <LeaveLayout />,
            children: [
              {
                path: "",
                element: <AdminLeavePage />,
              },
              {
                path: ":id",
                element: <AdminLeavePage />,
              },
            ],
          },
          {
            path: "project",
            children: [
              {
                path: "",
                element: <AdminProjectPage />,
              },
              {
                path: "create",
                element: <CreateProject />,
              },
              {
                path: "edit/:projectId",
                element: <CreateProject />,
              },
              {
                path: ":projectId",
                element: <AdminViewProject />,
              },
            ],
          },
          {
            path: "templates",
            element: <TemplatesPage />,
          },
          {
            path: "leave-policies",
            element: <LeavePoliciesPage />,
          },
          {
            path: "role-templates",
            element: <RoleTemplatesMatrixPage />,
          },
          {
            path: "contract",
            children: [
              {
                path: "create",
                element: <CreateTemplate />,
              },
              {
                path: "edit/:id",
                element: <CreateTemplate />,
              },
            ],
          },
          {
            path: "admins",
            element: <AdminsPage />,
          },
          {
            path: "users",
            children: [
              {
                path: "",
                element: <UsersPage />,
              },
              {
                path: ":userId",
                element: <UserViewPage />,
              },
            ],
          },
          {
            path: "departments",
            children: [
              {
                path: "",
                element: <DepartmentsPage />,
              },
              {
                path: ":departmentId",
                element: <DepartmentDetailPage />,
              },
            ],
          },
          {
            path: "colleges",
            children: [
              {
                path: "",
                element: <CollegesPage />,
              },
              {
                path: ":collegeId",
                element: <CollegeDetailPage />,
              },
            ],
          },
          {
            path: "batches",
            children: [
              {
                path: "",
                element: <BatchesPage />,
              },
              {
                path: ":batchId",
                element: <BatchDetailPage />,
              },
            ],
          },
          {
            path: "analytics",
            children: [
              {
                path: "",
                element: <OverviewAnalyticsPage />,
              },
              {
                path: "attendance",
                element: <AttendanceAnalyticsPage />,
              },
              {
                path: "leaves",
                element: <LeaveAnalyticsPage />,
              },
              {
                path: "projects",
                element: <ProjectAnalyticsPage />,
              },
              {
                path: "milestones",
                element: <MilestoneAnalyticsPage />,
              },
              {
                path: "spaces",
                element: <SpaceAnalyticsPage />,
              },
              {
                path: "marks",
                element: <MarksAnalyticsPage />,
              },
              {
                path: "intern/:internId",
                element: <InternAnalyticsPage />,
              },
            ],
          },
          // Timesheets route
          {
            path: "timesheets",
            element: <AdminTimesheetPage />,
          },
          {
            path: "timesheets/:username",
            element: <UserCheckinHistoryPage />,
          },
          {
            path: "working-hours-requests",
            element: <AdminWorkingHoursRequestsPage />,
          },
          {
            path: "marks",
            element: <MarksPage />,
          },
          {
            path: "spaces",
            element: <SpaceCalendarPage />,
          },
          {
            path: "milestones",
            children: [
              {
                path: "",
                element: <AdminMilestone />,
              },
              {
                path: "tasks",
                element: <DailyChecklistPage />,
              },
              {
                path: "create-task",
                element: <CreateTaskPage />,
              },
              {
                path: "assign-task",
                element: <AssignTaskPage />,
              },
              {
                path: "templates",
                element: <TemplatesListPage />,
              },
              {
                path: "templates/:templateId",
                element: <TemplateViewPage />,
              },
              {
                path: "create-template",
                element: <CreateTemplatePage />,
              },
              {
                path: "edit-template/:templateId",
                element: <CreateTemplatePage />,
              },
              {
                path: "/admin/milestones/edit-task/:taskId",
                element: <EditTaskPage />,
              },
            ],
          },
          {
            path: "time-history/:userId",
            element: <AdminTimeHistoryPage />,
          },
          {
            path: "documents",
            element: <AdminDocumentsPage />,
          },
          {
            path: "certificates",
            children: [
              {
                path: "create",
                element: <CreateCertificateTemplate />,
              },
              {
                path: "edit/:id",
                element: <CreateCertificateTemplate />,
              },
            ],
          },
        ],
      },
      {
        path: "intern",
        element: <DashboardLayout allowedRoles={["INTERN"]} />,
        children: [
          {
            path: "dashboard",
            element: <InternDashboard />,
          },
          {
            path: "time-tracking",
            element: <InternTimePage />,
          },
          {
            path: "welcome-photos",
            element: <WelcomePhotos />,
          },
          {
            path: "contract",
            element: <InternContractPage />,
          },
          {
            path: "certificates",
            element: <InternCertificatesPage />,
          },
          {
            path: "leave",
            element: <InternLeavePage />,
          },
          {
            path: "milestones",
            element: <InternMileStone />,
          },
          {
            path: "project/:projectId",
            element: <AdminViewProject />,
          },
          {
            path: "spaces",
            element: <SpaceCalendarPage />,
          },
        ],
      },
      {
        path: "mentor",
        element: <DashboardLayout allowedRoles={["MENTOR"]} />,
        children: [
          {
            path: "dashboard",
            element: <MentorDashboard />,
          },
          {
            path: "time-tracking",
            element: <InternTimePage />,
          },
          {
            path: "welcome-photos",
            element: <WelcomePhotos />,
          },
          {
            path: "contract",
            element: <InternContractPage />,
          },
          {
            path: "leave",
            element: <InternLeavePage />,
          },
          {
            path: "user/:userId",
            element: <UserViewPage />,
          },
          {
            path: "project/:projectId",
            element: <AdminViewProject />,
          },
          {
            path: "milestones",
            element: <InternMileStone />,
          },
          {
            path: "individual-assignment",
            element: <MentorIndividualAssignment />,
          },
          {
            path: "marks",
            element: <MarksPage />,
          },
          {
            path: "spaces",
            element: <SpaceCalendarPage />,
          },
        ],
      },
      {
        path: "college",
        element: <DashboardLayout allowedRoles={["COLLEGE_REP"]} />,
        children: [
          {
            path: "dashboard",
            element: <CollegeRepDashboard />,
          },
          {
            path: "student/:id",
            element: <CollegeRepStudentDetail />,
          },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
