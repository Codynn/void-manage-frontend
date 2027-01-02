import TitleHeader from "@/components/layout/TitleHeader";
import LeaveForm from "@/components/leave/LeaveForm";
import LeaveHistory from "@/components/leave/LeaveHistory";
import LeavePolicies from "@/components/leave/LeavePolicies";
import TimeAdjustmentForm from "@/components/time-adjustment/TimeAdjustmentForm";
import TimeAdjustmentHistory from "@/components/time-adjustment/TimeAdjustmentHistory";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useGetMyLeaveRequests, useGetMyLeaveRequestsPaginated } from "@/services/api/leave.api";
import { useGetMyTimeAdjustments, useGetMyTimeAdjustmentsPaginated } from "@/services/api/timeAdjustment.api";
import type { ILeaveRequest } from "@/types/leave.type";
import type { ITimeAdjustment } from "@/types/timeAdjustment.type";
import { AlertCircle, Calendar, Clock } from "lucide-react";
import { useState } from "react";

const InternLeavePage = () => {
  const [activeTab, setActiveTab] = useState("leaves");
  const [leavePagination, setLeavePagination] = useState({ page: 1, pageSize: 10 });
  const [taPagination, setTaPagination] = useState({ page: 1, pageSize: 10 });

  const { data: allLeaveData } = useGetMyLeaveRequests();
  const allLeaveRequests = allLeaveData?.items || allLeaveData || [];
  const { data: paginatedLeaveData, isLoading: leaveLoading } =
    useGetMyLeaveRequestsPaginated(leavePagination);

  const { data: allTaData } = useGetMyTimeAdjustments();
  const allTimeAdjustments: ITimeAdjustment[] = allTaData?.items || allTaData || [];
  const { data: paginatedTaData, isLoading: taLoading } =
    useGetMyTimeAdjustmentsPaginated(taPagination);

  const totalLeaveDays = allLeaveRequests
    ?.filter((req: ILeaveRequest) => req.status === "APPROVED")
    ?.reduce((sum: number, req: ILeaveRequest) => sum + req.days, 0);

  const pendingTaCount = allTimeAdjustments?.filter(
    (r) => r.status === "PENDING"
  ).length;

  return (
    <main className="p-4 md:p-6 space-y-6">
      <TitleHeader
        title="Leave & Time Adjustments"
        description="Manage leave requests and late in / early out requests"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="leaves">Leave Requests</TabsTrigger>
          <TabsTrigger value="time-adjustments">
            Late In / Early Out
            {pendingTaCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center h-5 min-w-5 rounded-full bg-amber-500 text-white text-[10px] font-medium px-1.5">
                {pendingTaCount}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* ── Leave Requests Tab ── */}
        <TabsContent value="leaves">
          <div className="space-y-6">
            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <Card className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                  <Calendar className="h-4 w-4 text-gray-700" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{allLeaveRequests?.length}</div>
                  <p className="text-xs text-gray-700 mt-2">Leave applications</p>
                </CardContent>
              </Card>

              <Card className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Days Taken</CardTitle>
                  <Clock className="h-4 w-4 text-gray-700" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalLeaveDays}</div>
                  <p className="text-xs text-gray-700 mt-2">Approved leave days</p>
                </CardContent>
              </Card>

              <Card className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <AlertCircle className="h-4 w-4 text-gray-700" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {allLeaveRequests?.filter((req: ILeaveRequest) => req.status === "PENDING").length}
                  </div>
                  <p className="text-xs text-gray-700 mt-2">Awaiting approval</p>
                </CardContent>
              </Card>
            </div>

            {/* Form + History */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <LeaveForm />
              </div>
              <div className="lg:col-span-2">
                <LeaveHistory
                  leaveRequests={
                    paginatedLeaveData || {
                      items: [],
                      totalItems: 0,
                      totalPages: 0,
                      currentPage: 1,
                      pageSize: 10,
                    }
                  }
                  onPageChange={(p) => setLeavePagination((prev) => ({ ...prev, page: p }))}
                  onPageSizeChange={(s) => setLeavePagination({ page: 1, pageSize: s })}
                  isLoading={leaveLoading}
                />
              </div>
            </div>

            <LeavePolicies />
          </div>
        </TabsContent>

        {/* ── Time Adjustments Tab ── */}
        <TabsContent value="time-adjustments">
          <div className="space-y-6">
            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <Card className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                  <Clock className="h-4 w-4 text-gray-700" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{allTimeAdjustments?.length}</div>
                  <p className="text-xs text-gray-700 mt-2">Time adjustment requests</p>
                </CardContent>
              </Card>

              <Card className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Approved</CardTitle>
                  <Clock className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {allTimeAdjustments?.filter((r) => r.status === "APPROVED").length}
                  </div>
                  <p className="text-xs text-gray-700 mt-2">Approved requests</p>
                </CardContent>
              </Card>

              <Card className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{pendingTaCount}</div>
                  <p className="text-xs text-gray-700 mt-2">Awaiting approval</p>
                </CardContent>
              </Card>
            </div>

            {/* Form + History */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <TimeAdjustmentForm />
              </div>
              <div className="lg:col-span-2">
                <TimeAdjustmentHistory
                  data={
                    paginatedTaData || {
                      items: [],
                      totalItems: 0,
                      totalPages: 0,
                      currentPage: 1,
                      pageSize: 10,
                    }
                  }
                  onPageChange={(p) => setTaPagination((prev) => ({ ...prev, page: p }))}
                  onPageSizeChange={(s) => setTaPagination({ page: 1, pageSize: s })}
                  isLoading={taLoading}
                />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default InternLeavePage;
