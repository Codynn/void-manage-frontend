import { useState } from "react";
import {
  useGetTimeAdjustments,
  useGetTimeAdjustmentStats,
  useReviewTimeAdjustment,
  useDeleteTimeAdjustment,
} from "@/services/api/timeAdjustment.api";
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
} from "@/components/ui/dialog";
import {
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  RefreshCw,
  User,
  Search,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Trash2,
  MoreHorizontal,
} from "lucide-react";
import type { ITimeAdjustment } from "@/types/timeAdjustment.type";
import { TIME_ADJUSTMENT_LABELS } from "@/types/timeAdjustment.type";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format, parseISO } from "date-fns";

type FilterStatus = "ALL" | "PENDING" | "APPROVED" | "REJECTED";
type FilterType = "ALL" | "LATE_IN" | "EARLY_OUT";

const AdminTimeAdjustmentList = () => {
  const [filters, setFilters] = useState({
    status: "ALL" as FilterStatus,
    type: "ALL" as FilterType,
    search: "",
  });
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 });

  const { data: adjustments, isLoading } = useGetTimeAdjustments({
    status: filters.status !== "ALL" ? filters.status : undefined,
    type: filters.type !== "ALL" ? filters.type : undefined,
    search: filters.search || undefined,
    ...pagination,
  });
  const { data: stats } = useGetTimeAdjustmentStats();
  const reviewMutation = useReviewTimeAdjustment();
  const deleteMutation = useDeleteTimeAdjustment();
  const queryClient = useQueryClient();

  const [rejectTarget, setRejectTarget] = useState<ITimeAdjustment | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const items: ITimeAdjustment[] = adjustments?.items || [];
  const totalPages = adjustments?.totalPages || 0;
  const currentPage = adjustments?.currentPage || 1;
  const totalItems = adjustments?.totalItems || 0;

  const updateFilters = (f: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...f }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleApprove = async (id: string) => {
    await reviewMutation.mutateAsync({ requestId: id, status: "APPROVED" });
    queryClient.invalidateQueries({ queryKey: ["timeAdjustments"] });
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget || !rejectReason.trim()) return;
    await reviewMutation.mutateAsync({
      requestId: rejectTarget._id,
      status: "REJECTED",
      reviewComment: rejectReason.trim(),
    });
    queryClient.invalidateQueries({ queryKey: ["timeAdjustments"] });
    setRejectTarget(null);
    setRejectReason("");
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this request?")) return;
    await deleteMutation.mutateAsync(id);
    queryClient.invalidateQueries({ queryKey: ["timeAdjustments"] });
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="border border-gray-200 gap-0">
        <CardHeader className="pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <CardTitle className="text-lg text-gray-900">Filters</CardTitle>
          </div>
          <Button
            variant="outline"
            onClick={() => updateFilters({ status: "ALL", type: "ALL", search: "" })}
            className="h-10"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={filters.search}
                  onChange={(e) => updateFilters({ search: e.target.value })}
                  className="w-full h-10 pl-10 pr-4 border border-gray-300 rounded-md focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Status</label>
              <Select
                value={filters.status}
                onValueChange={(v) => updateFilters({ status: v as FilterStatus })}
              >
                <SelectTrigger className="w-full h-10">
                  <SelectValue />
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
              <label className="text-sm font-medium text-gray-700">Type</label>
              <Select
                value={filters.type}
                onValueChange={(v) => updateFilters({ type: v as FilterType })}
              >
                <SelectTrigger className="w-full h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  <SelectItem value="LATE_IN">Late In</SelectItem>
                  <SelectItem value="EARLY_OUT">Early Out</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {([
          { key: "ALL", label: "Total", value: stats?.total || 0, Icon: TrendingUp, accent: "bg-gray-100 text-gray-700" },
          { key: "PENDING", label: "Pending", value: stats?.PENDING || 0, Icon: Clock, accent: "bg-amber-100 text-amber-700" },
          { key: "APPROVED", label: "Approved", value: stats?.APPROVED || 0, Icon: CheckCircle, accent: "bg-green-100 text-green-700" },
          { key: "REJECTED", label: "Rejected", value: stats?.REJECTED || 0, Icon: XCircle, accent: "bg-red-100 text-red-700" },
        ] as const).map((chip) => {
          const active = filters.status === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => updateFilters({ status: chip.key as FilterStatus })}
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
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${chip.accent}`}>
                  <chip.Icon className="h-4 w-4" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Request List */}
      <Card className="border border-gray-200 shadow-sm gap-4">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900">
            Time Adjustment Requests
            <span className="text-sm font-normal text-gray-500 ml-2">
              {totalItems} total
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-900 rounded-full animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No requests found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="border border-gray-300 rounded-md p-3 hover:shadow-md hover:border-gray-400 transition-all bg-white"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="h-3 w-3 text-gray-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-gray-900 text-sm truncate">
                            {item.user?.username ?? "Deleted User"}
                          </h3>
                          <Badge
                            variant="outline"
                            className={`text-[11px] ${
                              item.type === "LATE_IN"
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : "bg-orange-50 text-orange-700 border-orange-200"
                            }`}
                          >
                            {TIME_ADJUSTMENT_LABELS[item.type]}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`text-[11px] ${
                              item.status === "PENDING"
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : item.status === "APPROVED"
                                  ? "bg-green-50 text-green-800 border-green-200"
                                  : "bg-red-50 text-red-800 border-red-200"
                            }`}
                          >
                            {item.status}
                          </Badge>
                        </div>
                        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
                          <span>{format(parseISO(item.date), "EEE, MMM d, yyyy")}</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {item.expectedTime}
                            <ArrowRight className="h-3 w-3" />
                            {item.adjustedTime}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {item.status === "PENDING" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleApprove(item._id)}
                            disabled={reviewMutation.isPending}
                            className="h-7 px-2 bg-gray-900 hover:bg-gray-800 text-white text-xs"
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setRejectTarget(item)}
                            disabled={reviewMutation.isPending}
                            className="h-7 px-2 text-xs border-gray-400"
                          >
                            <XCircle className="h-3 w-3 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                          <DropdownMenuItem
                            onClick={() => handleDelete(item._id)}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">{item.reason}</p>

                  {item.status === "REJECTED" && item.reviewComment && (
                    <p className="text-xs text-red-600 mt-1">
                      Rejection reason: {item.reviewComment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t pt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Show</span>
                <Select
                  value={pagination.pageSize.toString()}
                  onValueChange={(v) => setPagination({ page: 1, pageSize: Number(v) })}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[10, 20, 50].map((n) => (
                      <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-gray-600">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reject Dialog */}
      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              This reason will be shown to {rejectTarget?.user?.username}.
            </p>
            <Textarea
              placeholder="Reason for rejection..."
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
              disabled={!rejectReason.trim() || reviewMutation.isPending}
              onClick={handleConfirmReject}
            >
              {reviewMutation.isPending ? "Rejecting..." : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminTimeAdjustmentList;
