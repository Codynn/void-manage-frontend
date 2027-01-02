import { useState, useMemo } from "react";
import {
  useGetLeaveRequests,
  useGetLeaveStats,
  useUpdateLeaveStatus,
  useDeleteLeaveRequest,
} from "@/services/api/leave.api";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Trash2,
  Filter,
  RefreshCw,
  User,
  Search,
  FileText,
  Calendar,
  ChevronRight,
  MoreHorizontal,
  TrendingUp,
  ChevronLeft,
} from "lucide-react";
import type { ILeaveRequest } from "@/types/leave.type";
import { LEAVE_TYPE_LABELS, type LeaveType } from "@/types/leave.type";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import AdminTimeAdjustmentList from "@/components/time-adjustment/AdminTimeAdjustmentList";

type FilterStatus = "ALL" | "PENDING" | "APPROVED" | "REJECTED";
type FilterTimeframe = "ALL" | "THIS_WEEK" | "THIS_MONTH" | "LAST_MONTH";
type FilterLeaveType = "ALL" | LeaveType;

const AdminLeavePage = () => {
  const [activeTab, setActiveTab] = useState("leaves");
  const [filters, setFilters] = useState({
    status: "ALL" as FilterStatus,
    timeframe: "ALL" as FilterTimeframe,
    intern: "ALL" as string,
    leaveType: "ALL" as FilterLeaveType,
    search: "" as string,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
  });

  // Translate the "timeframe" preset into concrete dates the backend understands
  const getTimeframeRange = (timeframe: FilterTimeframe) => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    switch (timeframe) {
      case "THIS_WEEK": {
        const dayOfWeek = startOfToday.getDay();
        const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        const start = new Date(startOfToday);
        start.setDate(start.getDate() - daysToMonday);
        return { startDate: start.toISOString(), endDate: now.toISOString() };
      }
      case "THIS_MONTH": {
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        return { startDate: start.toISOString(), endDate: now.toISOString() };
      }
      case "LAST_MONTH": {
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        return { startDate: start.toISOString(), endDate: end.toISOString() };
      }
      default:
        return {};
    }
  };

  const { status, timeframe, intern, leaveType, search } = filters;
  const { data: leaveRequests, isLoading } = useGetLeaveRequests({
    status: status !== "ALL" ? status : undefined,
    leaveType: leaveType !== "ALL" ? leaveType : undefined,
    intern: intern !== "ALL" ? intern : undefined,
    search: search || undefined,
    ...getTimeframeRange(timeframe),
    ...pagination,
  });
  const { data: leaveStats } = useGetLeaveStats();
  const updateLeaveStatus = useUpdateLeaveStatus();
  const deleteLeaveRequest = useDeleteLeaveRequest();
  const queryClient = useQueryClient();

  const [selectedLeave, setSelectedLeave] = useState<ILeaveRequest | null>(
    null,
  );
  const [rejectTarget, setRejectTarget] = useState<ILeaveRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Update filters function
  const updateFilters = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    // Reset to first page when filters change
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  // Pagination handlers
  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPagination({ page: 1, pageSize: newPageSize });
  };

  // Use the data directly from backend (already filtered)
  const filteredLeaveRequests = leaveRequests?.items || [];

  // Pagination info
  const paginationInfo = {
    totalItems: leaveRequests?.totalItems || 0,
    totalPages: leaveRequests?.totalPages || 0,
    currentPage: leaveRequests?.currentPage || 1,
    pageSize: leaveRequests?.pageSize || 10,
  };

  // Destructure for easier access
  const { totalItems, totalPages, currentPage, pageSize } = paginationInfo;

  // Generate page numbers for pagination controls
  const getPageNumbers = () => {
    const maxVisible = 5;
    const pages: (number | string)[] = [];

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  // Summary statistics - computed across the ENTIRE dataset, not just this page
  const stats = {
    total: leaveStats?.total || 0,
    pending: leaveStats?.PENDING || 0,
    approved: leaveStats?.APPROVED || 0,
    rejected: leaveStats?.REJECTED || 0,
  };

  // Unique interns for filter
  const uniqueInterns = useMemo(() => {
    const interns =
      leaveRequests?.items?.map((leave: ILeaveRequest) => leave.intern).filter(Boolean) || [];
    return interns.filter(
      (intern: any, index: number, self: any[]) =>
        index === self.findIndex((i: any) => i._id === intern._id),
    );
  }, [leaveRequests?.items]);

  const handleStatusUpdate = async (
    leaveId: string,
    status: "APPROVED" | "REJECTED",
    reviewComment?: string,
  ) => {
    try {
      await updateLeaveStatus.mutateAsync({ leaveId, status, reviewComment });
      queryClient.invalidateQueries({ queryKey: ["leaveRequests"] });
    } catch (error) {
      console.error("Failed to update leave status:", error);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget || !rejectReason.trim()) return;
    await handleStatusUpdate(rejectTarget._id, "REJECTED", rejectReason.trim());
    setRejectTarget(null);
    setRejectReason("");
  };

  const handleDeleteLeave = async (leaveId: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this leave request? This action cannot be undone.",
      )
    ) {
      try {
        await deleteLeaveRequest.mutateAsync(leaveId);
        queryClient.invalidateQueries({ queryKey: ["leaveRequests"] });
      } catch (error) {
        console.error("Failed to delete leave request:", error);
      }
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "PENDING":
        return "outline";
      case "APPROVED":
        return "default";
      case "REJECTED":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getStatusClasses = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-50 text-green-800 border-green-300";
      case "REJECTED":
        return "bg-red-50 text-red-800 border-red-300";
      case "PENDING":
        return "bg-amber-50 text-amber-800 border-amber-300";
      default:
        return "bg-gray-50 text-gray-700 border-gray-300";
    }
  };

  // Compute intern's remaining balance for the leave type on this request.
  const getRemainingForRequest = (leave: ILeaveRequest) => {
    const assigned: any[] = (leave.intern as any)?.assignedLeaves || [];
    const match = assigned.find((l) => l.leaveType === leave.leaveType);
    if (!match) return null;
    return (match.totalLeavesAvailable || 0) - (match.takenLeaves || 0);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="leaves">Leave Requests</TabsTrigger>
            <TabsTrigger value="time-adjustments">Late In / Early Out</TabsTrigger>
          </TabsList>
          <TabsContent value="time-adjustments">
            <AdminTimeAdjustmentList />
          </TabsContent>
          <TabsContent value="leaves">
        {/* Filters */}
        <Card className="border border-gray-200 gap-0">
          <CardHeader className="pb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <CardTitle className="text-lg text-gray-900">Filters</CardTitle>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({
                    status: "ALL",
                    timeframe: "ALL",
                    intern: "ALL",
                    leaveType: "ALL",
                    search: "",
                  });
                  setPagination({ page: 1, pageSize: 10 });
                }}
                className="w-full h-10"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
              {/* Search Bar */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Search
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, email, or reason..."
                    value={filters.search || ""}
                    onChange={(e) => updateFilters({ search: e.target.value })}
                    className="w-full h-10 pl-10 pr-4 border border-gray-300 rounded-md focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Status
                </label>
                <Select
                  value={filters.status}
                  onValueChange={(value) =>
                    updateFilters({ status: value as FilterStatus })
                  }
                >
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Timeframe
                </label>
                <Select
                  value={filters.timeframe}
                  onValueChange={(value) =>
                    updateFilters({ timeframe: value as FilterTimeframe })
                  }
                >
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Select timeframe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Time</SelectItem>
                    <SelectItem value="THIS_WEEK">This Week</SelectItem>
                    <SelectItem value="THIS_MONTH">This Month</SelectItem>
                    <SelectItem value="LAST_MONTH">Last Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Intern
                </label>
                <Select
                  value={filters.intern}
                  onValueChange={(value) => updateFilters({ intern: value })}
                >
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Select intern" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Interns</SelectItem>
                    {uniqueInterns?.map((intern: any) => (
                      <SelectItem key={intern._id} value={intern._id}>
                        {intern.username}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Leave Type
                </label>
                <Select
                  value={filters.leaveType}
                  onValueChange={(value) =>
                    updateFilters({ leaveType: value as FilterLeaveType })
                  }
                >
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Leave Types</SelectItem>
                    {Object.entries(LEAVE_TYPE_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-900 rounded-full animate-spin mb-4"></div>
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              Loading Leave Requests
            </h3>
            <p className="text-gray-600">Fetching leave requests...</p>
          </div>
        </div>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="leaves">Leave Requests</TabsTrigger>
          <TabsTrigger value="time-adjustments">Late In / Early Out</TabsTrigger>
        </TabsList>
        <TabsContent value="time-adjustments">
          <AdminTimeAdjustmentList />
        </TabsContent>
        <TabsContent value="leaves">
      {/* Filters */}
      <Card className="border border-gray-200 gap-0">
        <CardHeader className="pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <CardTitle className="text-lg text-gray-900">Filters</CardTitle>
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={() => {
                setFilters({
                  status: "ALL",
                  timeframe: "ALL",
                  intern: "ALL",
                  leaveType: "ALL",
                  search: "",
                });
              }}
              className="w-full h-10"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {/* Search Bar */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, or reason..."
                  value={filters.search || ""}
                  onChange={(e) => updateFilters({ search: e.target.value })}
                  className="w-full h-10 pl-10 pr-4 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Status
              </label>
              <Select
                value={filters.status}
                onValueChange={(value) =>
                  updateFilters({ status: value as FilterStatus })
                }
              >
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Timeframe
              </label>
              <Select
                value={filters.timeframe}
                onValueChange={(value) =>
                  updateFilters({ timeframe: value as FilterTimeframe })
                }
              >
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="Select timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Time</SelectItem>
                  <SelectItem value="THIS_WEEK">This Week</SelectItem>
                  <SelectItem value="THIS_MONTH">This Month</SelectItem>
                  <SelectItem value="LAST_MONTH">Last Month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Intern
              </label>
              <Select
                value={filters.intern}
                onValueChange={(value) => updateFilters({ intern: value })}
              >
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="Select intern" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Interns</SelectItem>
                  {uniqueInterns?.map((intern: any) => (
                    <SelectItem key={intern._id} value={intern._id}>
                      {intern.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Leave Type
              </label>
              <Select
                value={filters.leaveType}
                onValueChange={(value) =>
                  updateFilters({ leaveType: value as FilterLeaveType })
                }
              >
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Leave Types</SelectItem>
                  {Object.entries(LEAVE_TYPE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {(
          [
            {
              key: "ALL",
              label: "Total",
              value: stats.total || 0,
              Icon: TrendingUp,
              accent: "bg-gray-100 text-gray-700",
            },
            {
              key: "PENDING",
              label: "Pending",
              value: stats.pending || 0,
              Icon: Clock,
              accent: "bg-amber-100 text-amber-700",
            },
            {
              key: "APPROVED",
              label: "Approved",
              value: stats.approved || 0,
              Icon: CheckCircle,
              accent: "bg-green-100 text-green-700",
            },
            {
              key: "REJECTED",
              label: "Rejected",
              value: stats.rejected || 0,
              Icon: XCircle,
              accent: "bg-red-100 text-red-700",
            },
          ] as const
        ).map((chip) => {
          const active = filters.status === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() =>
                updateFilters({ status: chip.key as FilterStatus })
              }
              className={`text-left rounded-xl border p-4 transition-all ${
                active
                  ? "border-gray-900 ring-2 ring-gray-900/10 bg-white shadow-sm"
                  : "border-gray-200 bg-white hover:border-gray-400"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{chip.label}</p>
                  <p className="text-2xl font-bold">{chip.value}</p>
                </div>
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center ${chip.accent}`}
                >
                  <chip.Icon className="h-4 w-4" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Leave Requests */}
      <Card className="border border-gray-200 shadow-sm gap-4">
        <CardHeader className="">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-gray-100 rounded-md">
                <FileText className="h-4 w-4 text-gray-700" />
              </div>
              <div>
                <CardTitle className="text-lg text-gray-900">
                  Leave Requests
                </CardTitle>
                <p className="text-sm text-gray-500 mt-0.5">
                  Page {currentPage} of {totalPages} • Showing{" "}
                  {filteredLeaveRequests?.length || 0} of {totalItems} requests
                </p>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          {filteredLeaveRequests?.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                <CalendarDays className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 mb-1">
                No leave requests
              </h3>
              <p className="text-sm text-gray-500">
                {filters.search ||
                filters.status !== "ALL" ||
                filters.timeframe !== "ALL" ||
                filters.intern !== "ALL"
                  ? "No requests match your filters"
                  : "No requests submitted yet"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredLeaveRequests?.map((leave: ILeaveRequest) => (
                <div
                  key={leave._id}
                  className="border border-gray-300 rounded-md p-3 hover:shadow-md hover:border-gray-400 transition-all duration-200 bg-white"
                >
                  {/* Main Content Row */}
                  <div className="flex items-center justify-between gap-3 mb-2">
                    {/* Left: Intern Info & Dates */}
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="h-3 w-3 text-gray-600" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-gray-900 text-sm truncate">
                            {leave.intern?.username ?? "Deleted User"}
                          </h3>
                          <Badge
                            variant="outline"
                            className={`text-xs px-2 py-0.5 flex-shrink-0 border ${getStatusClasses(leave.status)}`}
                          >
                            {leave.status === "APPROVED" && (
                              <CheckCircle className="w-3 h-3 mr-1" />
                            )}
                            {leave.status === "REJECTED" && (
                              <XCircle className="w-3 h-3 mr-1" />
                            )}
                            {leave.status === "PENDING" && (
                              <Clock className="w-3 h-3 mr-1" />
                            )}
                            {leave.status}
                          </Badge>
                        </div>

                        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(leave.startDate)} -{" "}
                            {formatDate(leave.endDate)}
                          </span>
                          <span>
                            {leave.days} day{leave.days > 1 ? "s" : ""}
                          </span>
                          <span className="hidden sm:block">
                            {leave.leaveType &&
                            LEAVE_TYPE_LABELS[leave.leaveType as LeaveType]
                              ? LEAVE_TYPE_LABELS[leave.leaveType as LeaveType]
                              : "General Leave"}
                          </span>
                          {(() => {
                            const remaining = getRemainingForRequest(leave);
                            if (remaining === null) return null;
                            const afterApproval =
                              remaining - (leave.status === "PENDING" ? 0 : 0);
                            // When PENDING, quota is already consumed at submission, so remaining
                            // already reflects what the user has left AFTER approval. Show that plainly.
                            const warn =
                              leave.status === "PENDING" && afterApproval < 0;
                            return (
                              <span
                                className={
                                  warn
                                    ? "text-red-600 font-medium"
                                    : "text-gray-700"
                                }
                              >
                                Balance left after this:{" "}
                                <strong>{afterApproval}</strong>
                              </span>
                            );
                          })()}
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {/* Quick Actions for Pending */}
                      {leave.status === "PENDING" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() =>
                              handleStatusUpdate(leave._id, "APPROVED")
                            }
                            disabled={updateLeaveStatus.isPending}
                            className="h-7 px-2 bg-gray-900 hover:bg-gray-800 text-white text-xs"
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setRejectTarget(leave)}
                            disabled={updateLeaveStatus.isPending}
                            className="h-7 px-2 text-xs border-gray-400 text-gray-700 hover:bg-gray-50"
                          >
                            <XCircle className="h-3 w-3 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}

                      {/* View details inline — primary secondary action */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedLeave(leave)}
                            className="h-7 px-2 text-xs text-gray-600 hover:bg-gray-100"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <FileText className="h-5 w-5" />
                              Leave Request Details
                            </DialogTitle>
                          </DialogHeader>
                          {selectedLeave && (
                            <div className="space-y-4 mt-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Card className="border border-gray-200">
                                  <CardHeader className="pb-2">
                                    <CardTitle className="text-sm">
                                      Intern Information
                                    </CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-2">
                                    <div>
                                      <p className="text-xs text-gray-500">
                                        Name
                                      </p>
                                      <p className="font-medium">
                                        {selectedLeave.intern?.username ?? "Deleted User"}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-gray-500">
                                        Email
                                      </p>
                                      <p className="text-sm">
                                        {selectedLeave.intern?.email ?? "—"}
                                      </p>
                                    </div>
                                  </CardContent>
                                </Card>
                                <Card className="border border-gray-200">
                                  <CardHeader className="pb-2">
                                    <CardTitle className="text-sm">
                                      Leave Details
                                    </CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-2">
                                    <div className="grid grid-cols-2 gap-2">
                                      <div>
                                        <p className="text-xs text-gray-500">
                                          Start
                                        </p>
                                        <p className="text-sm font-medium">
                                          {formatDate(selectedLeave.startDate)}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-gray-500">
                                          End
                                        </p>
                                        <p className="text-sm font-medium">
                                          {formatDate(selectedLeave.endDate)}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div>
                                        <p className="text-xs text-gray-500">
                                          Duration
                                        </p>
                                        <p className="font-medium">
                                          {selectedLeave.days} days
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-gray-500">
                                          Status
                                        </p>
                                        <Badge
                                          variant={getStatusBadgeVariant(
                                            selectedLeave.status,
                                          )}
                                        >
                                          {selectedLeave.status}
                                        </Badge>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </div>
                              <Card className="border border-gray-200">
                                <CardHeader className="pb-2">
                                  <CardTitle className="text-sm">
                                    Reason
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                    {selectedLeave.reason}
                                  </p>
                                </CardContent>
                              </Card>
                              {selectedLeave.status === "REJECTED" &&
                                selectedLeave.reviewComment && (
                                  <Card className="border border-red-200 bg-red-50">
                                    <CardHeader className="pb-2">
                                      <CardTitle className="text-sm text-red-800">
                                        Rejection Reason
                                      </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                      <p className="text-sm text-red-700 whitespace-pre-wrap">
                                        {selectedLeave.reviewComment}
                                      </p>
                                    </CardContent>
                                  </Card>
                                )}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      {/* More Actions Dropdown */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 hover:bg-gray-100"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                          <DropdownMenuItem
                            onClick={() => handleDeleteLeave(leave._id)}
                            disabled={deleteLeaveRequest.isPending}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Compact reason section */}
                  <div className="flex items-start gap-2">
                    <FileText className="w-3 h-3 text-gray-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-gray-700 leading-relaxed line-clamp-2 flex-1">
                      {leave.reason}
                    </p>
                    <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                      {formatDate(leave.createdAt)}
                    </span>
                  </div>

                  {leave.status === "REJECTED" && leave.reviewComment && (
                    <p className="text-xs text-red-600 mt-1">
                      Rejection reason: {leave.reviewComment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t pt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Show</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) => handlePageSizeChange(Number(value))}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-gray-600">per page</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-1">
                  {getPageNumbers().map((page, index) => (
                    <Button
                      key={index}
                      variant={page === currentPage ? "default" : "outline"}
                      size="sm"
                      onClick={() =>
                        typeof page === "number" && handlePageChange(page)
                      }
                      disabled={typeof page !== "number"}
                      className={`w-8 h-8 p-0 ${
                        page === currentPage
                          ? "bg-gray-900 text-white border-gray-900 hover:bg-gray-800"
                          : "border-gray-300 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </Button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!rejectTarget}
        onOpenChange={(open) => !open && setRejectTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Leave Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              This reason will be shown to {rejectTarget?.intern?.username}.
            </p>
            <Textarea
              placeholder="e.g. Insufficient notice period"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={!rejectReason.trim() || updateLeaveStatus.isPending}
              onClick={handleConfirmReject}
            >
              {updateLeaveStatus.isPending ? "Rejecting..." : "Reject Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminLeavePage;
