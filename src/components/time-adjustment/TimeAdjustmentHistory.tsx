import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import type { ITimeAdjustment } from "@/types/timeAdjustment.type";
import { TIME_ADJUSTMENT_LABELS } from "@/types/timeAdjustment.type";
import { useCancelTimeAdjustment } from "@/services/api/timeAdjustment.api";
import { format, parseISO } from "date-fns";
import {
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

interface TimeAdjustmentHistoryProps {
  data: {
    items: ITimeAdjustment[];
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isLoading: boolean;
}

const statusBadge = (status: string) => {
  const variants: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800 border-amber-200",
    APPROVED: "bg-green-100 text-green-800 border-green-200",
    REJECTED: "bg-red-100 text-red-800 border-red-200",
  };
  return (
    <Badge
      variant="outline"
      className={`text-[11px] ${variants[status] || ""}`}
    >
      {status}
    </Badge>
  );
};

const TimeAdjustmentHistory = ({
  data,
  onPageChange,
  onPageSizeChange,
  isLoading,
}: TimeAdjustmentHistoryProps) => {
  const { mutate: cancelRequest } = useCancelTimeAdjustment();
  const items = data?.items || [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Request History</CardTitle>
        <Select
          value={String(data?.pageSize || 10)}
          onValueChange={(v) => onPageSizeChange(Number(v))}
        >
          <SelectTrigger className="w-[80px] h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[5, 10, 20].map((n) => (
              <SelectItem key={n} value={String(n)}>
                {n}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 rounded-lg bg-muted animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No time adjustment requests yet.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="rounded-lg border p-3 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={
                        item.type === "LATE_IN"
                          ? "bg-blue-50 text-blue-700 border-blue-200 text-[11px]"
                          : "bg-orange-50 text-orange-700 border-orange-200 text-[11px]"
                      }
                    >
                      {TIME_ADJUSTMENT_LABELS[item.type]}
                    </Badge>
                    {statusBadge(item.status)}
                  </div>
                  {item.status === "PENDING" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-muted-foreground hover:text-red-600"
                      onClick={() => cancelRequest(item._id)}
                    >
                      <X className="h-3 w-3 mr-1" />
                      Cancel
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{format(parseISO(item.date), "EEE, MMM d, yyyy")}</span>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {item.expectedTime}
                    <ArrowRight className="h-3 w-3" />
                    {item.adjustedTime}
                  </span>
                </div>

                <p className="text-sm">{item.reason}</p>

                {item.reviewComment && (
                  <p className="text-xs text-muted-foreground border-t pt-2 mt-1">
                    Review: {item.reviewComment}
                  </p>
                )}
              </div>
            ))}

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-muted-foreground">
                  Page {data.currentPage} of {data.totalPages}
                </p>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 w-7 p-0"
                    disabled={data.currentPage <= 1}
                    onClick={() => onPageChange(data.currentPage - 1)}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 w-7 p-0"
                    disabled={data.currentPage >= data.totalPages}
                    onClick={() => onPageChange(data.currentPage + 1)}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TimeAdjustmentHistory;
