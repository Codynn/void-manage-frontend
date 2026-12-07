import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Layers, ChevronRight, Pencil, Users } from "lucide-react";
import ConfirmDeleteDialog from "@/components/common/ConfirmDeleteDialog";
import { useGetBatches, useCreateBatch, useUpdateBatch, useDeleteBatch } from "@/services/api/batch.api";
import { useGetColleges } from "@/services/api/college.api";
import type { IBatch, IBatchFormData } from "@/types/batch.type";
import toast from "react-hot-toast";

const NONE = "__none__";

const emptyForm: IBatchFormData = { name: "", college: "", startDate: "", endDate: "", status: "active" };

const BatchesPage = () => {
  const navigate = useNavigate();
  const { data: batches, isLoading } = useGetBatches();
  const { data: colleges } = useGetColleges();
  const { mutate: createBatch, isPending: isCreating } = useCreateBatch();
  const { mutate: updateBatch, isPending: isUpdating } = useUpdateBatch();
  const { mutate: deleteBatch } = useDeleteBatch();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<IBatch | null>(null);
  const [form, setForm] = useState<IBatchFormData>(emptyForm);

  const set = (field: keyof IBatchFormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };

  const openEdit = (batch: IBatch, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(batch);
    const collegeId = typeof batch.college === "object" ? batch.college?._id : batch.college;
    setForm({
      name: batch.name,
      college: collegeId || "",
      startDate: batch.startDate ? batch.startDate.slice(0, 10) : "",
      endDate: batch.endDate ? batch.endDate.slice(0, 10) : "",
      status: batch.status,
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    const payload = { ...form, college: form.college || undefined };
    if (editing) {
      updateBatch({ id: editing._id, ...payload }, { onSuccess: () => { setDialogOpen(false); toast.success("Batch updated"); } });
    } else {
      createBatch(payload, { onSuccess: () => { setDialogOpen(false); toast.success("Batch created"); } });
    }
  };

  const statusColor = (s: string) => s === "active" ? "default" : s === "completed" ? "secondary" : "outline";

  const collegeName = (batch: IBatch) => {
    if (!batch.college) return null;
    return typeof batch.college === "object" ? batch.college.name : null;
  };

  return (
    <main className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <TitleHeader title="Batches" description="Manage intern batches and intake groups" link="/admin/dashboard" />
        <Button onClick={openCreate} className="gap-2"><Plus className="h-4 w-4" />New Batch</Button>
      </div>

      {!isLoading && (!batches || batches.length === 0) && (
        <Card className="p-12 text-center text-muted-foreground">
          <Layers className="h-10 w-10 mx-auto mb-3" />
          No batches yet. Create a batch to group interns by intake.
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" />Create Batch
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(batches || []).map((batch) => (
          <Card key={batch._id} className="p-5 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/admin/batches/${batch._id}`)}>
            <CardContent className="p-0 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold">{batch.name}</h3>
                </div>
                <Badge variant={statusColor(batch.status)}>{batch.status}</Badge>
              </div>
              {collegeName(batch) && (
                <p className="text-sm text-muted-foreground">{collegeName(batch)}</p>
              )}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{batch.activeInterns || 0} interns</span>
              </div>
              {(batch.startDate || batch.endDate) && (
                <p className="text-xs text-muted-foreground">
                  {batch.startDate ? new Date(batch.startDate).toLocaleDateString() : "—"} → {batch.endDate ? new Date(batch.endDate).toLocaleDateString() : "—"}
                </p>
              )}
              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={(e) => openEdit(batch, e)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <div onClick={(e) => e.stopPropagation()}>
                    <ConfirmDeleteDialog
                      title={`Delete "${batch.name}"?`}
                      description="This batch will be permanently removed. Interns linked to this batch must be reassigned first."
                      onConfirm={() => deleteBatch(batch._id)}
                    />
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Batch" : "New Batch"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name *</label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g., 2026-Winter" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">College</label>
              <Select value={form.college || NONE} onValueChange={(v) => set("college", v === NONE ? "" : v)}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {colleges?.filter((c) => c.status === "active").map((c) => (
                    <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Start Date</label>
                <Input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">End Date</label>
                <Input type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <Select value={form.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={!form.name.trim() || isCreating || isUpdating}>
              {editing ? "Save Changes" : "Create Batch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default BatchesPage;
