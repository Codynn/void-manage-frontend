import { useEffect, useMemo, useState } from "react";
import { format, addDays, parseISO, startOfWeek } from "date-fns";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  History,
  Users,
  MoreVertical,
  Pencil,
  Trash2,
  CalendarDays,
  LayoutGrid,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import TitleHeader from "@/components/layout/TitleHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  useGetRooms,
  useGetSpaces,
  useGetSpaceAvailability,
  useCreateAllocation,
  useCancelAllocation,
  useCreateRoutine,
  useDeleteRoutine,
  useRelocateRoutineOccurrence,
  useCreateRoom,
  useCreateSpace,
  useUpdateSpace,
  useArchiveSpace,
  useGetSpaceAuditLog,
} from "@/services/api/space.api";
import { useGetUserData } from "@/services/api/user.api";
import type {
  IRoom,
  ISpace,
  ISpaceAvailabilityBlock,
  DayOfWeek,
} from "@/types/space.type";

const DAY_NAMES: DayOfWeek[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DAY_START_HOUR = 8;
const DAY_END_HOUR = 20;
const SLOT_MINUTES_DAY = 60;
const SLOT_MINUTES_WEEK = 30;

const todayStr = () => format(new Date(), "yyyy-MM-dd");

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const fmtHHMM = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const colorForUser = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const hue = hash % 360;
  return `hsl(${hue} 65% 55%)`;
};

// -----------------------------------------------------------------------
// Space card: one bookable space's day view
// -----------------------------------------------------------------------

type SpaceCardProps = {
  space: ISpace;
  date: string;
  currentUserId: string;
  isAdmin: boolean;
};

const SpaceCard = ({ space, date, currentUserId, isAdmin }: SpaceCardProps) => {
  const { data: availability, isLoading } = useGetSpaceAvailability(space._id, date);
  const { mutate: createAllocation, isPending: creating } = useCreateAllocation();
  const { mutate: createRoutine } = useCreateRoutine();
  const { mutate: cancelAllocation } = useCancelAllocation();
  const { mutate: deleteRoutine } = useDeleteRoutine();
  const { mutate: relocateOccurrence } = useRelocateRoutineOccurrence();
  const { mutate: updateSpace, isPending: updatingSpace } = useUpdateSpace();
  const { mutate: archiveSpace, isPending: archivingSpace } = useArchiveSpace();

  const [bookingSlot, setBookingSlot] = useState<{ start: string; end: string } | null>(null);
  const [purpose, setPurpose] = useState("");
  const [repeatWeekly, setRepeatWeekly] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<ISpaceAvailabilityBlock | null>(null);
  const [dragRange, setDragRange] = useState<{ anchor: number; cursor: number } | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editName, setEditName] = useState(space.name);
  const [editCapacity, setEditCapacity] = useState(space.capacity ? String(space.capacity) : "");
  const [editLocation, setEditLocation] = useState(space.location || "");

  const openEdit = () => {
    setEditName(space.name);
    setEditCapacity(space.capacity ? String(space.capacity) : "");
    setEditLocation(space.location || "");
    setEditOpen(true);
  };

  const submitEdit = () => {
    if (!editName.trim()) return;
    updateSpace(
      {
        id: space._id,
        name: editName.trim(),
        capacity: editCapacity ? Number(editCapacity) : undefined,
        location: editLocation.trim() || undefined,
      },
      { onSuccess: () => setEditOpen(false) }
    );
  };

  const confirmDelete = () => {
    archiveSpace(space._id, { onSuccess: () => setDeleteOpen(false) });
  };

  const busy = availability?.busy || [];
  const dayName = availability?.dayName || DAY_NAMES[parseISO(date).getDay()];

  type Slot = {
    start: number;
    end: number;
    busyBlock?: ISpaceAvailabilityBlock;
    busyLabel?: boolean;
  };
  const gridSlots = useMemo<Slot[]>(() => {
    const dayStart = DAY_START_HOUR * 60;
    const dayEnd = DAY_END_HOUR * 60;
    const slots: Slot[] = [];
    for (let s = dayStart; s < dayEnd; s += SLOT_MINUTES_DAY) {
      const slot: Slot = { start: s, end: s + SLOT_MINUTES_DAY };
      const block = busy.find((b) => {
        const bs = toMinutes(b.startTime);
        const be = b.endTime === "(open)" ? dayEnd : toMinutes(b.endTime);
        return bs < slot.end && be > slot.start;
      });
      if (block) slot.busyBlock = block;
      slots.push(slot);
    }
    for (let i = 0; i < slots.length; i++) {
      const b = slots[i].busyBlock;
      if (b && (i === 0 || slots[i - 1].busyBlock !== b)) slots[i].busyLabel = true;
    }
    return slots;
  }, [busy]);

  const resolveDragRange = (anchor: number, cursor: number) => {
    if (!gridSlots[anchor] || gridSlots[anchor].busyBlock) return null;
    const dir = cursor >= anchor ? 1 : -1;
    let start = anchor;
    let end = anchor;
    if (dir === 1) {
      for (let i = anchor + 1; i <= cursor; i++) {
        if (!gridSlots[i] || gridSlots[i].busyBlock) break;
        end = i;
      }
    } else {
      for (let i = anchor - 1; i >= cursor; i--) {
        if (!gridSlots[i] || gridSlots[i].busyBlock) break;
        start = i;
      }
    }
    return { start, end };
  };

  const openBookingFromRange = (anchor: number, cursor: number) => {
    const r = resolveDragRange(anchor, cursor);
    if (!r) return;
    const startMin = gridSlots[r.start].start;
    const endMin = gridSlots[r.end].end;
    setBookingSlot({ start: fmtHHMM(startMin), end: fmtHHMM(endMin) });
    setPurpose("");
    setRepeatWeekly(false);
  };

  useEffect(() => {
    if (!dragRange) return;
    const finish = () => {
      setDragRange((cur) => {
        if (cur) openBookingFromRange(cur.anchor, cur.cursor);
        return null;
      });
    };
    window.addEventListener("mouseup", finish);
    window.addEventListener("touchend", finish);
    return () => {
      window.removeEventListener("mouseup", finish);
      window.removeEventListener("touchend", finish);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragRange]);

  const confirmBooking = () => {
    if (!bookingSlot) return;
    createAllocation(
      { space: space._id, date, startTime: bookingSlot.start, endTime: bookingSlot.end, purpose },
      {
        onSuccess: () => {
          if (repeatWeekly) {
            createRoutine({
              space: space._id,
              dayOfWeek: dayName,
              startTime: bookingSlot.start,
              endTime: bookingSlot.end,
              title: purpose || "Weekly booking",
            });
          }
          setBookingSlot(null);
        },
      }
    );
  };

  const activeRange = dragRange ? resolveDragRange(dragRange.anchor, dragRange.cursor) : null;

  const handleBlockClick = (block: ISpaceAvailabilityBlock) => {
    setSelectedBlock(block);
  };

  const cancelMyBooking = () => {
    if (!selectedBlock?.allocationId) return;
    cancelAllocation({ id: selectedBlock.allocationId }, { onSuccess: () => setSelectedBlock(null) });
  };

  const cancelMyRoutine = (mode: "today" | "all") => {
    if (!selectedBlock?.routineId) return;
    if (mode === "today") {
      relocateOccurrence(
        { id: selectedBlock.routineId, date, status: "cleared", note: "Skipped" },
        { onSuccess: () => setSelectedBlock(null) }
      );
    } else {
      deleteRoutine(selectedBlock.routineId, { onSuccess: () => setSelectedBlock(null) });
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center justify-between gap-2">
          <span className="truncate">{space.name}</span>
          <div className="flex items-center gap-1 shrink-0">
            {space.capacity ? (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Users className="h-3 w-3" />
                {space.capacity}
              </span>
            ) : null}
            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={openEdit}>
                    <Pencil className="h-4 w-4 mr-2" />Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteOpen(true)}>
                    <Trash2 className="h-4 w-4 mr-2" />Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardTitle>
        {space.location ? <p className="text-xs text-muted-foreground">{space.location}</p> : null}
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            <LoaderCircle className="h-4 w-4 animate-spin" />
          </div>
        ) : (
          <div className="grid gap-px rounded-md overflow-hidden border bg-border select-none" style={{ gridTemplateColumns: "48px 1fr" }}>
            {gridSlots.map((slot, i) => {
              const inSelection = !!activeRange && i >= activeRange.start && i <= activeRange.end;
              const block = slot.busyBlock;
              const mine = block?.source === "allocation" && block.bookedBy?._id === currentUserId;
              const bg = block
                ? block.source === "routine"
                  ? "hsl(220 50% 55%)"
                  : block.bookedBy
                    ? colorForUser(block.bookedBy._id)
                    : "hsl(0 0% 55%)"
                : undefined;

              return (
                <div key={i} className="contents">
                  <div className="bg-muted/40 text-[10px] text-muted-foreground flex items-center justify-center font-mono">
                    {fmtHHMM(slot.start)}
                  </div>
                  {block ? (
                    <button
                      type="button"
                      onClick={() => handleBlockClick(block)}
                      className="h-7 px-2 text-[11px] text-white text-left truncate hover:ring-2 hover:ring-foreground/30 transition"
                      style={{ background: bg, opacity: mine ? 1 : 0.92 }}
                      title={
                        block.source === "allocation"
                          ? `${block.title} · ${block.bookedBy?.username || "Unknown"}`
                          : `${block.title}${block.batch ? ` · ${block.batch}` : ""} (weekly)`
                      }
                    >
                      <span className="font-medium">
                        {block.source === "allocation"
                          ? block.bookedBy?.username || "Booked"
                          : block.title}
                        {block.source === "allocation" && slot.busyLabel && block.title ? ` · ${block.title}` : ""}
                        {block.source === "routine" && slot.busyLabel ? " · weekly" : ""}
                      </span>
                    </button>
                  ) : (
                    <div
                      role="button"
                      tabIndex={0}
                      onMouseDown={(e) => { e.preventDefault(); setDragRange({ anchor: i, cursor: i }); }}
                      onMouseEnter={() => { if (dragRange) setDragRange({ ...dragRange, cursor: i }); }}
                      onTouchStart={() => setDragRange({ anchor: i, cursor: i })}
                      onTouchMove={(e) => {
                        const t = e.touches[0];
                        const el = document.elementFromPoint(t.clientX, t.clientY) as HTMLElement | null;
                        const idx = el?.dataset?.slotIdx;
                        if (idx && dragRange) setDragRange({ ...dragRange, cursor: Number(idx) });
                      }}
                      data-slot-idx={i}
                      className={`h-7 cursor-pointer transition ${inSelection ? "bg-primary/30 ring-1 ring-primary ring-inset" : "bg-background hover:bg-primary/10"}`}
                      style={{ touchAction: "none" }}
                      aria-label={`Book ${fmtHHMM(slot.start)}–${fmtHHMM(slot.end)}`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
        {activeRange && (
          <p className="text-xs text-primary mt-2 font-medium">
            {fmtHHMM(gridSlots[activeRange.start].start)} – {fmtHHMM(gridSlots[activeRange.end].end)}
            {" · "}{activeRange.end - activeRange.start + 1}h selected
          </p>
        )}
      </CardContent>

      {/* Booking confirmation dialog */}
      <Dialog open={!!bookingSlot} onOpenChange={(o) => !o && setBookingSlot(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book {space.name}</DialogTitle>
            <DialogDescription>{bookingSlot?.start} – {bookingSlot?.end} · {format(parseISO(date), "EEE, MMM d")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor={`purpose-${space._id}`} className="text-xs">Purpose (optional)</Label>
              <Input id={`purpose-${space._id}`} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Deep work, meeting, ..." />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox checked={repeatWeekly} onCheckedChange={(v) => setRepeatWeekly(!!v)} />
              <span>Repeat every {dayName} at this time</span>
            </label>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setBookingSlot(null)}>Cancel</Button>
            <Button onClick={confirmBooking} disabled={creating}>{creating ? "Booking..." : "Confirm"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Busy block detail dialog */}
      <Dialog open={!!selectedBlock} onOpenChange={(o) => !o && setSelectedBlock(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedBlock?.title}</DialogTitle>
            <DialogDescription>
              {space.name} · {selectedBlock?.startTime} – {selectedBlock?.endTime}
              {selectedBlock?.source === "routine" ? " · Weekly routine" : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="text-sm space-y-1">
            {selectedBlock?.source === "allocation" && (
              <>
                <p>Booked by: <strong>{selectedBlock.bookedBy?.username || "—"}</strong></p>
                <p>Status: <Badge variant="outline">{selectedBlock.status}</Badge></p>
              </>
            )}
            {selectedBlock?.source === "routine" && selectedBlock.batch ? <p>Batch: {selectedBlock.batch}</p> : null}
          </div>
          <DialogFooter className="flex-wrap gap-2">
            {selectedBlock?.source === "allocation" && (selectedBlock.bookedBy?._id === currentUserId || isAdmin) && (
              <Button variant="destructive" onClick={cancelMyBooking}>Cancel booking</Button>
            )}
            {selectedBlock?.source === "routine" && (
              <>
                <Button variant="outline" onClick={() => cancelMyRoutine("today")}>Skip today</Button>
                <Button variant="destructive" onClick={() => cancelMyRoutine("all")}>End routine</Button>
              </>
            )}
            <Button variant="ghost" onClick={() => setSelectedBlock(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit space dialog (admin) */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit space</DialogTitle>
            <DialogDescription>Update this space's details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Name</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="e.g. Desk 3" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Capacity</Label>
                <Input type="number" min={1} value={editCapacity} onChange={(e) => setEditCapacity(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Location</Label>
                <Input value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={submitEdit} disabled={updatingSpace || !editName.trim()}>{updatingSpace ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete space dialog (admin) */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {space.name}?</DialogTitle>
            <DialogDescription>This archives the space and removes it from the calendar. Existing bookings are kept for records.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={archivingSpace}>{archivingSpace ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

// -----------------------------------------------------------------------
// Week view: single space across 7 days (Sun-Sat), 30-min slots, drag-to-book
// -----------------------------------------------------------------------

type WeekSlot = {
  start: number;
  end: number;
  busyBlock?: ISpaceAvailabilityBlock;
  busyLabel?: boolean;
};

const useWeekDaySlots = (spaceId: string, date: string) => {
  const { data: availability, isLoading } = useGetSpaceAvailability(spaceId, date);
  const busy = availability?.busy || [];
  const dayName = availability?.dayName || DAY_NAMES[parseISO(date).getDay()];

  const slots = useMemo<WeekSlot[]>(() => {
    const dayStart = DAY_START_HOUR * 60;
    const dayEnd = DAY_END_HOUR * 60;
    const result: WeekSlot[] = [];
    for (let s = dayStart; s < dayEnd; s += SLOT_MINUTES_WEEK) {
      const slot: WeekSlot = { start: s, end: s + SLOT_MINUTES_WEEK };
      const block = busy.find((b) => {
        const bs = toMinutes(b.startTime);
        const be = b.endTime === "(open)" ? dayEnd : toMinutes(b.endTime);
        return bs < slot.end && be > slot.start;
      });
      if (block) slot.busyBlock = block;
      result.push(slot);
    }
    for (let i = 0; i < result.length; i++) {
      const b = result[i].busyBlock;
      if (b && (i === 0 || result[i - 1].busyBlock !== b)) result[i].busyLabel = true;
    }
    return result;
  }, [busy]);

  return { slots, dayName, isLoading };
};

const WeekView = ({
  space,
  weekStart,
  currentUserId,
  isAdmin,
}: {
  space: ISpace;
  weekStart: string;
  currentUserId: string;
  isAdmin: boolean;
}) => {
  const weekDates = useMemo(() => {
    const start = parseISO(weekStart);
    return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), "yyyy-MM-dd"));
  }, [weekStart]);

  const day0 = useWeekDaySlots(space._id, weekDates[0]);
  const day1 = useWeekDaySlots(space._id, weekDates[1]);
  const day2 = useWeekDaySlots(space._id, weekDates[2]);
  const day3 = useWeekDaySlots(space._id, weekDates[3]);
  const day4 = useWeekDaySlots(space._id, weekDates[4]);
  const day5 = useWeekDaySlots(space._id, weekDates[5]);
  const day6 = useWeekDaySlots(space._id, weekDates[6]);
  const days = [day0, day1, day2, day3, day4, day5, day6];

  const { mutate: createAllocation, isPending: creating } = useCreateAllocation();
  const { mutate: createRoutine } = useCreateRoutine();
  const { mutate: cancelAllocation } = useCancelAllocation();
  const { mutate: deleteRoutine } = useDeleteRoutine();
  const { mutate: relocateOccurrence } = useRelocateRoutineOccurrence();

  const [bookingSlot, setBookingSlot] = useState<{ date: string; dayName: string; start: string; end: string } | null>(null);
  const [purpose, setPurpose] = useState("");
  const [repeatWeekly, setRepeatWeekly] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<{ block: ISpaceAvailabilityBlock; date: string } | null>(null);
  // drag state: dayIdx + slot row index
  const [dragState, setDragState] = useState<{ dayIdx: number; anchor: number; cursor: number } | null>(null);

  const resolveDrag = (dayIdx: number, anchor: number, cursor: number) => {
    const daySlots = days[dayIdx].slots;
    if (!daySlots[anchor] || daySlots[anchor].busyBlock) return null;
    const dir = cursor >= anchor ? 1 : -1;
    let start = anchor, end = anchor;
    if (dir === 1) { for (let i = anchor + 1; i <= cursor; i++) { if (!daySlots[i] || daySlots[i].busyBlock) break; end = i; } }
    else { for (let i = anchor - 1; i >= cursor; i--) { if (!daySlots[i] || daySlots[i].busyBlock) break; start = i; } }
    return { start, end };
  };

  useEffect(() => {
    if (!dragState) return;
    const finish = () => {
      setDragState((cur) => {
        if (cur) {
          const r = resolveDrag(cur.dayIdx, cur.anchor, cur.cursor);
          if (r) {
            const daySlots = days[cur.dayIdx].slots;
            setBookingSlot({
              date: weekDates[cur.dayIdx],
              dayName: days[cur.dayIdx].dayName,
              start: fmtHHMM(daySlots[r.start].start),
              end: fmtHHMM(daySlots[r.end].end),
            });
            setPurpose("");
            setRepeatWeekly(false);
          }
        }
        return null;
      });
    };
    window.addEventListener("mouseup", finish);
    window.addEventListener("touchend", finish);
    return () => { window.removeEventListener("mouseup", finish); window.removeEventListener("touchend", finish); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragState]);

  const confirmBooking = () => {
    if (!bookingSlot) return;
    createAllocation(
      { space: space._id, date: bookingSlot.date, startTime: bookingSlot.start, endTime: bookingSlot.end, purpose },
      {
        onSuccess: () => {
          if (repeatWeekly) {
            createRoutine({ space: space._id, dayOfWeek: bookingSlot.dayName as DayOfWeek, startTime: bookingSlot.start, endTime: bookingSlot.end, title: purpose || "Weekly booking" });
          }
          setBookingSlot(null);
        },
      }
    );
  };

  const cancelMyBooking = () => {
    if (!selectedBlock?.block.allocationId) return;
    cancelAllocation({ id: selectedBlock.block.allocationId }, { onSuccess: () => setSelectedBlock(null) });
  };
  const cancelMyRoutine = (mode: "today" | "all") => {
    if (!selectedBlock?.block.routineId) return;
    if (mode === "today") relocateOccurrence({ id: selectedBlock.block.routineId, date: selectedBlock.date, status: "cleared", note: "Skipped" }, { onSuccess: () => setSelectedBlock(null) });
    else deleteRoutine(selectedBlock.block.routineId, { onSuccess: () => setSelectedBlock(null) });
  };

  const timeSlots = useMemo(() => {
    const s: number[] = [];
    for (let m = DAY_START_HOUR * 60; m < DAY_END_HOUR * 60; m += SLOT_MINUTES_WEEK) s.push(m);
    return s;
  }, []);

  const today = todayStr();
  const activeRange = dragState ? resolveDrag(dragState.dayIdx, dragState.anchor, dragState.cursor) : null;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <div
            className="grid select-none min-w-[700px]"
            style={{ gridTemplateColumns: "52px repeat(7, 1fr)" }}
          >
            {/* Header row */}
            <div className="sticky top-0 z-10 bg-muted/80 border-b p-1" />
            {weekDates.map((d) => {
              const dateObj = parseISO(d);
              const isTodayCol = d === today;
              return (
                <div
                  key={d}
                  className={`sticky top-0 z-10 border-b border-l px-1 py-2 text-center text-xs font-medium ${
                    isTodayCol ? "bg-primary/10 text-primary" : "bg-muted/80"
                  }`}
                >
                  <div className="text-[10px] text-muted-foreground uppercase">{format(dateObj, "EEE")}</div>
                  <div className={`text-sm ${isTodayCol ? "font-bold" : ""}`}>{format(dateObj, "d")}</div>
                </div>
              );
            })}

            {/* Grid body: time label + 7 day cells per row */}
            {timeSlots.map((mins, rowIdx) => {
              const isHour = mins % 60 === 0;
              return (
                <div key={mins} className="contents">
                  <div className={`flex items-start justify-center pt-0.5 text-[10px] font-mono text-muted-foreground ${isHour && rowIdx > 0 ? "border-t border-border" : ""}`}>
                    {isHour ? fmtHHMM(mins) : ""}
                  </div>
                  {days.map((day, dayIdx) => {
                    const slot = day.slots[rowIdx];
                    if (!slot) return <div key={dayIdx} className="border-l h-6" />;
                    const block = slot.busyBlock;
                    const inSelection = !!activeRange && dragState?.dayIdx === dayIdx && rowIdx >= activeRange.start && rowIdx <= activeRange.end;
                    const isTodayCol = weekDates[dayIdx] === today;

                    if (day.isLoading) {
                      return <div key={dayIdx} className="border-l h-6 bg-muted/20" />;
                    }

                    if (block) {
                      const mine = block.source === "allocation" && block.bookedBy?._id === currentUserId;
                      const bg = block.source === "routine"
                        ? "hsl(220 50% 55%)"
                        : block.bookedBy ? colorForUser(block.bookedBy._id) : "hsl(0 0% 55%)";
                      return (
                        <button
                          key={dayIdx}
                          type="button"
                          onClick={() => setSelectedBlock({ block, date: weekDates[dayIdx] })}
                          className="border-l h-6 px-1 text-[10px] text-white text-left truncate hover:ring-1 hover:ring-foreground/30 transition"
                          style={{ background: bg, opacity: mine ? 1 : 0.88 }}
                          title={block.source === "allocation" ? `${block.bookedBy?.username || "Booked"} · ${block.title}` : `${block.title} (weekly)`}
                        >
                          {slot.busyLabel && (
                            <span className="font-medium">
                              {block.source === "allocation" ? block.bookedBy?.username || "Booked" : block.title}
                            </span>
                          )}
                        </button>
                      );
                    }

                    return (
                      <div
                        key={dayIdx}
                        role="button"
                        tabIndex={0}
                        onMouseDown={(e) => { e.preventDefault(); setDragState({ dayIdx, anchor: rowIdx, cursor: rowIdx }); }}
                        onMouseEnter={() => { if (dragState && dragState.dayIdx === dayIdx) setDragState({ ...dragState, cursor: rowIdx }); }}
                        className={`border-l h-6 cursor-pointer transition ${
                          inSelection
                            ? "bg-primary/30 ring-1 ring-primary ring-inset"
                            : isTodayCol ? "bg-primary/5 hover:bg-primary/15" : "bg-background hover:bg-primary/10"
                        }`}
                        style={{ touchAction: "none" }}
                        aria-label={`Book ${fmtHHMM(slot.start)}–${fmtHHMM(slot.end)}`}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>

      {/* Booking dialog */}
      <Dialog open={!!bookingSlot} onOpenChange={(o) => !o && setBookingSlot(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book {space.name}</DialogTitle>
            <DialogDescription>{bookingSlot?.start} – {bookingSlot?.end} · {bookingSlot ? format(parseISO(bookingSlot.date), "EEE, MMM d") : ""}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Purpose (optional)</Label>
              <Input value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Deep work, meeting, ..." />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox checked={repeatWeekly} onCheckedChange={(v) => setRepeatWeekly(!!v)} />
              <span>Repeat every {bookingSlot?.dayName} at this time</span>
            </label>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setBookingSlot(null)}>Cancel</Button>
            <Button onClick={confirmBooking} disabled={creating}>{creating ? "Booking..." : "Confirm"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail dialog */}
      <Dialog open={!!selectedBlock} onOpenChange={(o) => !o && setSelectedBlock(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedBlock?.block.title}</DialogTitle>
            <DialogDescription>
              {space.name} · {selectedBlock?.block.startTime} – {selectedBlock?.block.endTime}
              {selectedBlock ? ` · ${format(parseISO(selectedBlock.date), "EEE, MMM d")}` : ""}
              {selectedBlock?.block.source === "routine" ? " · Weekly" : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="text-sm space-y-1">
            {selectedBlock?.block.source === "allocation" && (
              <>
                <p>Booked by: <strong>{selectedBlock.block.bookedBy?.username || "—"}</strong></p>
                <p>Status: <Badge variant="outline">{selectedBlock.block.status}</Badge></p>
              </>
            )}
            {selectedBlock?.block.source === "routine" && selectedBlock.block.batch ? <p>Batch: {selectedBlock.block.batch}</p> : null}
          </div>
          <DialogFooter className="flex-wrap gap-2">
            {selectedBlock?.block.source === "allocation" && (selectedBlock.block.bookedBy?._id === currentUserId || isAdmin) && (
              <Button variant="destructive" onClick={cancelMyBooking}>Cancel booking</Button>
            )}
            {selectedBlock?.block.source === "routine" && (
              <>
                <Button variant="outline" onClick={() => cancelMyRoutine("today")}>Skip today</Button>
                <Button variant="destructive" onClick={() => cancelMyRoutine("all")}>End routine</Button>
              </>
            )}
            <Button variant="ghost" onClick={() => setSelectedBlock(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

// -----------------------------------------------------------------------
// Admin: inline room / space creation dialogs
// -----------------------------------------------------------------------

const AddRoomDialog = ({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) => {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const { mutate: createRoom, isPending } = useCreateRoom();
  const submit = () => {
    if (!name.trim()) return;
    createRoom({ name: name.trim(), location: location.trim() || undefined }, {
      onSuccess: () => { setName(""); setLocation(""); onOpenChange(false); },
    });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Add room</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ground floor" /></div>
          <div className="space-y-1"><Label>Location (optional)</Label><Input value={location} onChange={(e) => setLocation(e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={isPending || !name.trim()}>{isPending ? "Adding..." : "Add"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const AddSpaceDialog = ({ open, onOpenChange, roomId }: { open: boolean; onOpenChange: (v: boolean) => void; roomId?: string | null }) => {
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [location, setLocation] = useState("");
  const { mutate: createSpace, isPending } = useCreateSpace();
  const submit = () => {
    if (!name.trim()) return;
    createSpace(
      { name: name.trim(), location: location.trim() || undefined, capacity: capacity ? Number(capacity) : undefined, room: roomId || null },
      { onSuccess: () => { setName(""); setCapacity(""); setLocation(""); onOpenChange(false); } }
    );
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Add space</DialogTitle><DialogDescription>Added to the current room tab.</DialogDescription></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Desk 3" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Capacity</Label><Input type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} /></div>
            <div className="space-y-1"><Label>Location</Label><Input value={location} onChange={(e) => setLocation(e.target.value)} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={isPending || !name.trim()}>{isPending ? "Adding..." : "Add"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// -----------------------------------------------------------------------
// Audit log drawer (admin only)
// -----------------------------------------------------------------------

const AuditLogDrawer = () => {
  const { data: logs } = useGetSpaceAuditLog();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5"><History className="h-4 w-4" />Activity</Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader><SheetTitle>Activity log</SheetTitle></SheetHeader>
        <div className="mt-4 space-y-2">
          {(logs || []).map((log: any) => (
            <div key={log._id} className="text-sm border rounded p-2">
              <div className="flex justify-between">
                <strong>{log.action}</strong>
                <span className="text-xs text-muted-foreground">{format(new Date(log.createdAt), "MMM d, HH:mm")}</span>
              </div>
              <div className="text-xs text-muted-foreground">{log.entityType} · {log.performedBy?.username || "system"}</div>
              {log.message ? <div className="text-xs mt-1">{log.message}</div> : null}
            </div>
          ))}
          {!logs?.length && <p className="text-sm text-muted-foreground">No activity yet.</p>}
        </div>
      </SheetContent>
    </Sheet>
  );
};

// -----------------------------------------------------------------------
// Main page
// -----------------------------------------------------------------------

const UNGROUPED = "__ungrouped__";

type ViewMode = "day" | "week";

const SpaceCalendarPage = () => {
  const { data: user } = useGetUserData();
  const isAdmin = user?.role === "ADMIN";

  const { data: rooms } = useGetRooms("active");
  const { data: spaces } = useGetSpaces("active");
  const [date, setDate] = useState(todayStr());
  const [activeRoom, setActiveRoom] = useState<string>("");
  const [addRoomOpen, setAddRoomOpen] = useState(false);
  const [addSpaceOpen, setAddSpaceOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>("");

  const roomList: IRoom[] = rooms || [];
  const spaceList: ISpace[] = spaces || [];

  const ungroupedSpaces = spaceList.filter((s) => !s.room);
  const tabs = useMemo(() => {
    const t = roomList.map((r) => ({ id: r._id, name: r.name }));
    if (ungroupedSpaces.length) t.push({ id: UNGROUPED, name: "Unassigned" });
    return t;
  }, [roomList, ungroupedSpaces.length]);

  const currentTab = activeRoom || tabs[0]?.id || "";
  const spacesInTab =
    currentTab === UNGROUPED
      ? ungroupedSpaces
      : spaceList.filter(
          (s) => (typeof s.room === "object" ? s.room?._id : s.room) === currentTab
        );

  // Auto-select first space when switching to week view or when spaces change
  useEffect(() => {
    if (viewMode === "week" && spacesInTab.length && !spacesInTab.find(s => s._id === selectedSpaceId)) {
      setSelectedSpaceId(spacesInTab[0]._id);
    }
  }, [viewMode, spacesInTab, selectedSpaceId]);

  const selectedSpace = spacesInTab.find(s => s._id === selectedSpaceId);

  // Week calculation: start of week containing `date`, Sunday-based
  const weekStart = useMemo(() => {
    return format(startOfWeek(parseISO(date), { weekStartsOn: 0 }), "yyyy-MM-dd");
  }, [date]);

  const shiftDay = (days: number) =>
    setDate(format(addDays(parseISO(date), days), "yyyy-MM-dd"));

  const shiftWeek = (weeks: number) =>
    setDate(format(addDays(parseISO(weekStart), weeks * 7), "yyyy-MM-dd"));

  return (
    <main className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <TitleHeader
          title="Spaces"
          description="Pick a free slot to book it — tick repeat to book every week at the same time."
        />
        <div className="flex items-center gap-2">
          {isAdmin && <AuditLogDrawer />}
        </div>
      </div>

      {/* View toggle + date controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center border rounded-md">
          <Button
            variant={viewMode === "day" ? "default" : "ghost"}
            size="sm"
            className="h-8 gap-1.5 rounded-r-none"
            onClick={() => setViewMode("day")}
          >
            <CalendarDays className="h-3.5 w-3.5" />Day
          </Button>
          <Button
            variant={viewMode === "week" ? "default" : "ghost"}
            size="sm"
            className="h-8 gap-1.5 rounded-l-none"
            onClick={() => setViewMode("week")}
          >
            <LayoutGrid className="h-3.5 w-3.5" />Week
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => viewMode === "week" ? shiftWeek(-1) : shiftDay(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {viewMode === "day" ? (
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-44 h-8" />
          ) : (
            <span className="text-sm font-medium px-2">
              {format(parseISO(weekStart), "MMM d")} – {format(addDays(parseISO(weekStart), 6), "MMM d, yyyy")}
            </span>
          )}
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => viewMode === "week" ? shiftWeek(1) : shiftDay(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8" onClick={() => setDate(todayStr())}>
            Today
          </Button>
        </div>

        {viewMode === "day" && (
          <span className="text-sm text-muted-foreground ml-2">
            {format(parseISO(date), "EEEE, MMMM d, yyyy")}
          </span>
        )}
      </div>

      {/* Room tabs */}
      <div className="flex items-center gap-1 border-b overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveRoom(t.id)}
            className={`px-4 py-2 text-sm whitespace-nowrap border-b-2 transition ${
              currentTab === t.id
                ? "border-primary text-foreground font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.name}
          </button>
        ))}
        {isAdmin && (
          <Button variant="ghost" size="sm" className="ml-1 gap-1" onClick={() => setAddRoomOpen(true)}>
            <Plus className="h-4 w-4" />Room
          </Button>
        )}
      </div>

      {/* Space selector chips (week view) */}
      {viewMode === "week" && spacesInTab.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {spacesInTab.map((s) => (
            <button
              key={s._id}
              type="button"
              onClick={() => setSelectedSpaceId(s._id)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-all ${
                selectedSpaceId === s._id
                  ? "border-primary bg-primary/10 text-primary font-medium"
                  : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {s.name}
              {s.capacity && (
                <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                  <Users className="h-2.5 w-2.5" />{s.capacity}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {!tabs.length ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No rooms or spaces yet.{isAdmin ? " Click \"+ Room\" above to begin." : ""}
          </CardContent>
        </Card>
      ) : viewMode === "day" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {spacesInTab.map((space) => (
            <div key={space._id} id={`space-card-${space._id}`}>
              <SpaceCard space={space} date={date} currentUserId={user?._id || ""} isAdmin={isAdmin} />
            </div>
          ))}
          {isAdmin && currentTab !== UNGROUPED && (
            <button
              type="button"
              onClick={() => setAddSpaceOpen(true)}
              className="border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 py-10 text-muted-foreground hover:text-foreground hover:border-primary transition min-h-[200px]"
            >
              <Plus className="h-6 w-6" />
              <span className="text-sm">Add space to this room</span>
            </button>
          )}
        </div>
      ) : selectedSpace ? (
        <WeekView
          space={selectedSpace}
          weekStart={weekStart}
          currentUserId={user?._id || ""}
          isAdmin={isAdmin}
        />
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No spaces in this room.
          </CardContent>
        </Card>
      )}

      <AddRoomDialog open={addRoomOpen} onOpenChange={setAddRoomOpen} />
      <AddSpaceDialog open={addSpaceOpen} onOpenChange={setAddSpaceOpen} roomId={currentTab === UNGROUPED ? null : currentTab} />
    </main>
  );
};

export default SpaceCalendarPage;
