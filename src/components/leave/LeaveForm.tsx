import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar as CalendarUI } from '../ui/calendar';
import { useForm, Controller } from 'react-hook-form';
import type { TLeaveRequestForm } from '@/types/leave.type';
import { LEAVE_TYPE_LABELS, LEAVE_DURATION_LABELS, type LeaveType, type LeaveDurationType } from '@/types/leave.type';
import { useCreateLeaveRequest, useGetMyLeaveRequests } from '@/services/api/leave.api';
import { LoaderCircle, AlertCircle, Calendar, Info, CalendarDays } from 'lucide-react';
import { useGetUserData } from '@/services/api/user.api';
import { useState, useEffect } from 'react';
import { format, parseISO, differenceInCalendarDays } from 'date-fns';
import { cn } from '@/lib/utils';

const toDateStr = (d: Date) => format(d, 'yyyy-MM-dd');

const LeaveForm = () => {
  const { data: userData } = useGetUserData();
  const { data: myLeavesData } = useGetMyLeaveRequests();
  const myLeaves: any[] = myLeavesData?.items || myLeavesData || [];

  const [selectedLeaveType, setSelectedLeaveType] = useState<LeaveType | null>(null);
  const [durationType, setDurationType] = useState<LeaveDurationType>('SINGLE_DAY');
  const [requestedDays, setRequestedDays] = useState<number>(0);
  const [validationError, setValidationError] = useState<string>('');

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TLeaveRequestForm>({
    defaultValues: {
      leaveType: undefined,
      durationType: 'SINGLE_DAY',
      startDate: '',
      endDate: '',
      shiftStartTime: '',
      shiftEndTime: '',
      reason: '',
    },
  });

  const { mutate: createLeaveRequest, isPending: isCreating } = useCreateLeaveRequest();

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const shiftStartTime = watch('shiftStartTime');
  const shiftEndTime = watch('shiftEndTime');

  // Dates that already have approved/pending leaves, to warn & highlight.
  const bookedDates: { date: Date; status: string }[] = myLeaves
    .filter((l) => l.status !== 'REJECTED')
    .flatMap((l) => {
      const s = parseISO(l.startDate);
      const e = parseISO(l.endDate);
      const span = Math.max(0, differenceInCalendarDays(e, s));
      return Array.from({ length: span + 1 }, (_, i) => {
        const d = new Date(s);
        d.setDate(s.getDate() + i);
        return { date: d, status: l.status };
      });
    });

  useEffect(() => {
    if (durationType === 'SHIFT') {
      if (shiftStartTime && shiftEndTime) {
        const [sh, sm] = shiftStartTime.split(':').map(Number);
        const [eh, em] = shiftEndTime.split(':').map(Number);
        const hours = eh + em / 60 - (sh + sm / 60);
        setRequestedDays(hours > 0 ? Math.round((hours / 8) * 100) / 100 : 0);
      } else {
        setRequestedDays(0);
      }
    } else if (durationType === 'SINGLE_DAY') {
      setRequestedDays(startDate ? 1 : 0);
    } else if (startDate && endDate) {
      const diffDays = differenceInCalendarDays(parseISO(endDate), parseISO(startDate)) + 1;
      setRequestedDays(diffDays > 0 ? diffDays : 0);
    } else {
      setRequestedDays(0);
    }
  }, [durationType, startDate, endDate, shiftStartTime, shiftEndTime]);

  const hasAssignedLeaves = !!userData?.assignedLeaves?.length;

  const getAvailableLeaves = (leaveType: LeaveType) => {
    if (!userData?.assignedLeaves) return 0;
    const leave = userData.assignedLeaves.find((l: any) => l.leaveType === leaveType);
    return leave ? leave.totalLeavesAvailable - leave.takenLeaves : 0;
  };

  const validateLeaveRequest = () => {
    if (!selectedLeaveType) {
      setValidationError('Please select a leave type');
      return false;
    }
    const availableLeaves = getAvailableLeaves(selectedLeaveType);
    if (availableLeaves <= 0) {
      setValidationError(`No remaining balance for ${LEAVE_TYPE_LABELS[selectedLeaveType]}.`);
      return false;
    }
    if (requestedDays > availableLeaves) {
      setValidationError(
        `Requesting ${requestedDays} but only ${availableLeaves} available for ${LEAVE_TYPE_LABELS[selectedLeaveType]}.`
      );
      return false;
    }
    setValidationError('');
    return true;
  };

  useEffect(() => {
    if (selectedLeaveType && requestedDays > 0) validateLeaveRequest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLeaveType, requestedDays]);

  const onSubmit = (data: TLeaveRequestForm) => {
    if (!validateLeaveRequest()) return;
    const submissionData: TLeaveRequestForm = {
      ...data,
      durationType,
      startDate: data.startDate,
      endDate: durationType === 'MULTI_DAY' ? data.endDate : data.startDate,
    };
    createLeaveRequest(submissionData, {
      onSuccess: () => {
        reset();
        setSelectedLeaveType(null);
        setDurationType('SINGLE_DAY');
      },
    });
  };

  if (!hasAssignedLeaves) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Apply for Leave</CardTitle>
          <CardDescription className="text-gray-700">
            Submit a new leave request with reason and dates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <Info className="h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-medium text-amber-900">No leave types assigned</p>
              <p className="text-sm text-amber-700 mt-1">
                You don't have any leave types assigned to your account yet, so you can't apply
                for leave. Please contact your admin.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // --- Date picker (single or range) ---
  const dateLabel = (() => {
    if (!startDate) return 'Pick a date';
    if (durationType === 'MULTI_DAY') {
      return endDate
        ? `${format(parseISO(startDate), 'MMM d')} – ${format(parseISO(endDate), 'MMM d, yyyy')}`
        : `${format(parseISO(startDate), 'MMM d, yyyy')} – …`;
    }
    return format(parseISO(startDate), 'EEE, MMM d, yyyy');
  })();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Apply for Leave</CardTitle>
        <CardDescription className="text-gray-700">
          Submit a new leave request with reason and dates
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Leave Type */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />
              Leave Type
            </Label>
            <Controller
              name="leaveType"
              control={control}
              rules={{ required: 'Please select a leave type' }}
              render={({ field }) => (
                <Select
                  value={field.value || ''}
                  onValueChange={(value: LeaveType) => {
                    field.onChange(value);
                    setSelectedLeaveType(value);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    {userData?.assignedLeaves?.map((leave: any) => {
                      const availableLeaves = leave.totalLeavesAvailable - leave.takenLeaves;
                      return (
                        <SelectItem
                          key={leave.leaveType}
                          value={leave.leaveType}
                          disabled={availableLeaves <= 0}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span>{LEAVE_TYPE_LABELS[leave.leaveType as LeaveType]}</span>
                            <span className="text-xs text-gray-500 ml-2">
                              {availableLeaves <= 0 ? '(no balance)' : `(${availableLeaves} left)`}
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.leaveType && <p className="text-red-500 text-sm">{errors.leaveType.message}</p>}
          </div>

          {/* Segmented Duration — stable 3-tab control */}
          <div className="space-y-2">
            <Label className="text-sm">Duration</Label>
            <div className="grid grid-cols-3 gap-1 rounded-md border bg-muted/50 p-1">
              {(Object.keys(LEAVE_DURATION_LABELS) as LeaveDurationType[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setDurationType(key);
                    setValue('durationType', key);
                    if (key !== 'MULTI_DAY') setValue('endDate', '');
                  }}
                  className={cn(
                    'rounded px-3 py-1.5 text-xs font-medium transition-colors',
                    durationType === key
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {LEAVE_DURATION_LABELS[key]}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {durationType === 'SHIFT'
                ? 'Shift counts as a fraction of a day: 8h = 1 day.'
                : durationType === 'MULTI_DAY'
                  ? 'Both start and end dates are counted.'
                  : 'A single calendar day.'}
            </p>
          </div>

          {/* Date (range or single) — stable slot, swaps picker mode in-place */}
          <div className="space-y-2">
            <Label className="text-sm">{durationType === 'MULTI_DAY' ? 'Date range' : 'Date'}</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn('w-full justify-start text-left font-normal', !startDate && 'text-muted-foreground')}
                >
                  <CalendarDays className="mr-2 h-4 w-4" />
                  {dateLabel}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                {durationType === 'MULTI_DAY' ? (
                  <CalendarUI
                    mode="range"
                    numberOfMonths={2}
                    disabled={{ before: new Date() }}
                    modifiers={{
                      approved: bookedDates.filter((b) => b.status === 'APPROVED').map((b) => b.date),
                      pending: bookedDates.filter((b) => b.status === 'PENDING').map((b) => b.date),
                    }}
                    modifiersClassNames={{
                      approved: 'bg-green-100 text-green-900',
                      pending: 'bg-amber-100 text-amber-900',
                    }}
                    selected={{
                      from: startDate ? parseISO(startDate) : undefined,
                      to: endDate ? parseISO(endDate) : undefined,
                    }}
                    onSelect={(range) => {
                      setValue('startDate', range?.from ? toDateStr(range.from) : '');
                      setValue('endDate', range?.to ? toDateStr(range.to) : '');
                    }}
                  />
                ) : (
                  <CalendarUI
                    mode="single"
                    disabled={{ before: new Date() }}
                    modifiers={{
                      approved: bookedDates.filter((b) => b.status === 'APPROVED').map((b) => b.date),
                      pending: bookedDates.filter((b) => b.status === 'PENDING').map((b) => b.date),
                    }}
                    modifiersClassNames={{
                      approved: 'bg-green-100 text-green-900',
                      pending: 'bg-amber-100 text-amber-900',
                    }}
                    selected={startDate ? parseISO(startDate) : undefined}
                    onSelect={(d) => setValue('startDate', d ? toDateStr(d) : '')}
                  />
                )}
                <div className="border-t px-3 py-2 text-[11px] text-muted-foreground flex gap-3">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm bg-green-200 inline-block" />
                    Your approved leave
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm bg-amber-200 inline-block" />
                    Your pending leave
                  </span>
                </div>
              </PopoverContent>
            </Popover>
            <input type="hidden" {...register('startDate', { required: true })} />
            {durationType === 'MULTI_DAY' && (
              <input type="hidden" {...register('endDate', { required: true })} />
            )}
          </div>

          {/* Shift times — only when SHIFT; same top-margin so form doesn't jump */}
          {durationType === 'SHIFT' && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="shiftStartTime" className="text-sm">Shift Start</Label>
                <Input
                  id="shiftStartTime"
                  type="time"
                  {...register('shiftStartTime', { required: durationType === 'SHIFT' })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shiftEndTime" className="text-sm">Shift End</Label>
                <Input
                  id="shiftEndTime"
                  type="time"
                  {...register('shiftEndTime', { required: durationType === 'SHIFT' })}
                />
              </div>
            </div>
          )}

          {/* Live balance summary — single consolidated line */}
          {selectedLeaveType && (
            <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>
                <strong>{LEAVE_TYPE_LABELS[selectedLeaveType]}</strong>
              </span>
              <span>Available: <strong>{getAvailableLeaves(selectedLeaveType)}</strong></span>
              {requestedDays > 0 && (
                <>
                  <span>− Requesting: <strong>{requestedDays}</strong></span>
                  <span>
                    = Remaining:{' '}
                    <strong
                      className={cn(
                        getAvailableLeaves(selectedLeaveType) - requestedDays < 0
                          ? 'text-red-600'
                          : 'text-blue-900'
                      )}
                    >
                      {getAvailableLeaves(selectedLeaveType) - requestedDays}
                    </strong>
                  </span>
                </>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-sm">Reason for Leave</Label>
            <Textarea
              id="reason"
              {...register('reason', { required: true })}
              placeholder="Please provide a detailed reason for your leave request..."
              rows={3}
              required
            />
            {errors.reason && <p className="text-red-500 text-sm">Reason is required</p>}
          </div>

          {validationError && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
              <p className="text-sm text-red-700">{validationError}</p>
            </div>
          )}

          <Button disabled={isCreating || !!validationError} type="submit" className="w-full">
            Submit Leave Request
            {isCreating && <LoaderCircle className="w-4 h-4 ml-2 animate-spin" />}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default LeaveForm;
