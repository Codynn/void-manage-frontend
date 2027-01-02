import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar as CalendarUI } from "../ui/calendar";
import { useForm, Controller } from "react-hook-form";
import type { TTimeAdjustmentForm, TimeAdjustmentType } from "@/types/timeAdjustment.type";
import { TIME_ADJUSTMENT_LABELS } from "@/types/timeAdjustment.type";
import { useCreateTimeAdjustment } from "@/services/api/timeAdjustment.api";
import { LoaderCircle, CalendarDays, Clock } from "lucide-react";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

const toDateStr = (d: Date) => format(d, "yyyy-MM-dd");

const TimeAdjustmentForm = () => {
  const [adjustmentType, setAdjustmentType] = useState<TimeAdjustmentType>("LATE_IN");

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TTimeAdjustmentForm>({
    defaultValues: {
      type: "LATE_IN",
      date: "",
      expectedTime: "",
      adjustedTime: "",
      reason: "",
    },
  });

  const { mutate: createRequest, isPending } = useCreateTimeAdjustment();
  const dateValue = watch("date");

  const onSubmit = (data: TTimeAdjustmentForm) => {
    createRequest(
      { ...data, type: adjustmentType },
      {
        onSuccess: () => {
          reset();
          setAdjustmentType("LATE_IN");
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Request Time Adjustment</CardTitle>
        <CardDescription className="text-gray-700">
          Submit a late arrival or early departure request
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Type selector */}
          <div className="space-y-2">
            <Label className="text-sm">Type</Label>
            <div className="grid grid-cols-2 gap-1 rounded-md border bg-muted/50 p-1">
              {(Object.keys(TIME_ADJUSTMENT_LABELS) as TimeAdjustmentType[]).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setAdjustmentType(key);
                      setValue("type", key);
                    }}
                    className={cn(
                      "rounded px-3 py-1.5 text-xs font-medium transition-colors",
                      adjustmentType === key
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {TIME_ADJUSTMENT_LABELS[key]}
                  </button>
                )
              )}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {adjustmentType === "LATE_IN"
                ? "Request to arrive later than your scheduled start time."
                : "Request to leave earlier than your scheduled end time."}
            </p>
          </div>

          {/* Date picker */}
          <div className="space-y-2">
            <Label className="text-sm">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !dateValue && "text-muted-foreground"
                  )}
                >
                  <CalendarDays className="mr-2 h-4 w-4" />
                  {dateValue
                    ? format(parseISO(dateValue), "EEE, MMM d, yyyy")
                    : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarUI
                  mode="single"
                  selected={dateValue ? parseISO(dateValue) : undefined}
                  onSelect={(d) => setValue("date", d ? toDateStr(d) : "")}
                />
              </PopoverContent>
            </Popover>
            <input type="hidden" {...register("date", { required: true })} />
            {errors.date && (
              <p className="text-red-500 text-sm">Date is required</p>
            )}
          </div>

          {/* Time inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm">
                <Clock className="h-3.5 w-3.5" />
                {adjustmentType === "LATE_IN" ? "Scheduled Start" : "Scheduled End"}
              </Label>
              <Controller
                name="expectedTime"
                control={control}
                rules={{ required: "Required" }}
                render={({ field }) => (
                  <Input type="time" {...field} />
                )}
              />
              {errors.expectedTime && (
                <p className="text-red-500 text-sm">Required</p>
              )}
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm">
                <Clock className="h-3.5 w-3.5" />
                {adjustmentType === "LATE_IN" ? "Arriving At" : "Leaving At"}
              </Label>
              <Controller
                name="adjustedTime"
                control={control}
                rules={{ required: "Required" }}
                render={({ field }) => (
                  <Input type="time" {...field} />
                )}
              />
              {errors.adjustedTime && (
                <p className="text-red-500 text-sm">Required</p>
              )}
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="ta-reason" className="text-sm">
              Reason
            </Label>
            <Textarea
              id="ta-reason"
              {...register("reason", { required: true })}
              placeholder={
                adjustmentType === "LATE_IN"
                  ? "Why will you be arriving late?"
                  : "Why do you need to leave early?"
              }
              rows={3}
              required
            />
            {errors.reason && (
              <p className="text-red-500 text-sm">Reason is required</p>
            )}
          </div>

          <Button disabled={isPending} type="submit" className="w-full">
            Submit Request
            {isPending && (
              <LoaderCircle className="w-4 h-4 ml-2 animate-spin" />
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default TimeAdjustmentForm;
