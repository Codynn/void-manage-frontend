import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useGetColleges } from "@/services/api/college.api";
import { useGetBatches } from "@/services/api/batch.api";
import { useGetDepartments } from "@/services/api/department.api";
import type { AnalyticsQuery, DateRangePreset } from "@/types/analytics.type";

const NONE = "__all__";

const RANGE_OPTIONS: { value: DateRangePreset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this_week", label: "This Week" },
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "this_month", label: "This Month" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "last_3_months", label: "Last 3 Months" },
  { value: "custom", label: "Custom Range" },
];

interface Props {
  query: AnalyticsQuery;
  onChange: (query: AnalyticsQuery) => void;
  showEntityFilters?: boolean;
}

const AnalyticsFilters = ({ query, onChange, showEntityFilters = true }: Props) => {
  const { data: colleges } = useGetColleges();
  const { data: batches } = useGetBatches();
  const { data: departments } = useGetDepartments();

  const set = (key: keyof AnalyticsQuery, value: string) => {
    const next = { ...query, [key]: value === NONE ? undefined : value };
    if (key === "range" && value !== "custom") {
      delete next.from;
      delete next.to;
    }
    if (key === "from" && next.to && value > next.to) {
      next.to = value;
    }
    if (key === "to" && next.from && value < next.from) {
      next.from = value;
    }
    onChange(next);
  };

  const hasActiveFilters = query.college || query.batch || query.department || query.range === "custom";

  const clearFilters = () => {
    onChange({ range: "today" });
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <label className="text-xs font-medium text-muted-foreground">Time Range</label>
        <Select value={query.range || "today"} onValueChange={(v) => set("range", v)}>
          <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {RANGE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {query.range === "custom" && (
        <>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">From</label>
            <Input type="date" className="w-[140px]" value={query.from || ""} max={query.to || undefined} onChange={(e) => set("from", e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">To</label>
            <Input type="date" className="w-[140px]" value={query.to || ""} min={query.from || undefined} onChange={(e) => set("to", e.target.value)} />
          </div>
        </>
      )}

      {showEntityFilters && (
        <>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">College</label>
            <Select value={query.college || NONE} onValueChange={(v) => set("college", v)}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="All" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>All Colleges</SelectItem>
                {colleges?.map((c) => (
                  <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Batch</label>
            <Select value={query.batch || NONE} onValueChange={(v) => set("batch", v)}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="All" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>All Batches</SelectItem>
                {batches?.map((b) => (
                  <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Department</label>
            <Select value={query.department || NONE} onValueChange={(v) => set("department", v)}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="All" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>All Departments</SelectItem>
                {departments?.map((d) => (
                  <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-muted-foreground">
          <X className="h-3.5 w-3.5" />
          Clear filters
        </Button>
      )}
    </div>
  );
};

export default AnalyticsFilters;
