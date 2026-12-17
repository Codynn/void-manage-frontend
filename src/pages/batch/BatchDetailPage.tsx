import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useGetBatchById, useUpdateBatch, useDeleteBatch } from "@/services/api/batch.api";
import { useGetColleges } from "@/services/api/college.api";
import AssignInternDialog from "@/components/common/AssignInternDialog";
import ConfirmDeleteDialog from "@/components/common/ConfirmDeleteDialog";
import { Calendar, Users, Pencil } from "lucide-react";
import type { IBatchFormData } from "@/types/batch.type";
import toast from "react-hot-toast";

const NONE = "__none__";

const BatchDetailPage = () => {
  const { batchId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useGetBatchById(batchId);
  const { data: colleges } = useGetColleges();
  const { mutate: updateBatch, isPending: isUpdating } = useUpdateBatch();
  const { mutate: deleteBatch } = useDeleteBatch();

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<IBatchFormData>({ name: "", college: "", startDate: "", endDate: "", status: "active" });

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!data) return <div className="p-6">Batch not found</div>;

  const collegeName = typeof data.college === "object" ? data.college?.name : null;

  const openEdit = () => {
    const collegeId = typeof data.college === "object" ? data.college?._id : data.college;
    setForm({
      name: data.name,
      college: collegeId || "",
      startDate: data.startDate ? data.startDate.slice(0, 10) : "",
      endDate: data.endDate ? data.endDate.slice(0, 10) : "",
      status: data.status,
    });
    setEditOpen(true);
  };

  const set = (field: keyof IBatchFormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleUpdate = () => {
    if (!form.name.trim()) return;
    updateBatch(
      { id: data._id, ...form, college: form.college || undefined },
      { onSuccess: () => { setEditOpen(false); toast.success("Batch updated"); } }
    );
  };

  const handleDelete = () => {
    deleteBatch(data._id, {
      onSuccess: () => { toast.success("Batch deleted"); navigate("/admin/batches"); },
    });
  };

  return (
    <main className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <TitleHeader title={data.name} description={collegeName || "Batch details"} link="/admin/batches" />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={openEdit} className="gap-1.5">
            <Pencil className="h-3.5 w-3.5" />Edit
          </Button>
          <ConfirmDeleteDialog
            title={`Delete "${data.name}"?`}
            description="This batch will be permanently removed. Interns linked to this batch must be reassigned first."
            onConfirm={handleDelete}
            trigger={<Button variant="destructive" size="sm">Delete</Button>}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Batch Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Badge variant={data.status === "active" ? "default" : "secondary"}>{data.status}</Badge>
            {collegeName && <p>College: {collegeName}</p>}
            {data.startDate && <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />Start: {new Date(data.startDate).toLocaleDateString()}</p>}
            {data.endDate && <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />End: {new Date(data.endDate).toLocaleDateString()}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Statistics</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total interns: <strong>{data.interns?.length || 0}</strong></p>
            <p>Active: <strong>{data.interns?.filter((i: any) => !i.archived).length || 0}</strong></p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2"><Users className="h-4 w-4" />Interns in {data.name}</CardTitle>
            <AssignInternDialog entityId={data._id} entityName={data.name} field="batch" invalidateKey="batch" />
          </div>
        </CardHeader>
        <CardContent>
          {(!data.interns || data.interns.length === 0) ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground text-sm mb-3">No interns in this batch yet.</p>
              <div className="flex items-center justify-center gap-2">
                <AssignInternDialog entityId={data._id} entityName={data.name} field="batch" invalidateKey="batch" />
                <Link to="/admin/users"><Button variant="ghost" size="sm">Go to Users</Button></Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4">Name</th>
                    <th className="pb-2 pr-4">Email</th>
                    <th className="pb-2 pr-4">College</th>
                    <th className="pb-2 pr-4">Department</th>
                    <th className="pb-2 pr-4">Start Date</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.interns.map((intern: any) => (
                    <tr key={intern._id} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer"
                      onClick={() => navigate(`/admin/users/${intern._id}`)}>
                      <td className="py-2 pr-4 font-medium">{intern.username}</td>
                      <td className="py-2 pr-4">{intern.email}</td>
                      <td className="py-2 pr-4">{typeof intern.college === "object" ? intern.college?.name : "—"}</td>
                      <td className="py-2 pr-4">{typeof intern.department === "object" ? intern.department?.name : "—"}</td>
                      <td className="py-2 pr-4">{intern.startDate ? new Date(intern.startDate).toLocaleDateString() : "—"}</td>
                      <td className="py-2"><Badge variant={intern.archived ? "secondary" : "default"}>{intern.archived ? "Archived" : "Active"}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Batch</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name *</label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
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
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={!form.name.trim() || isUpdating}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default BatchDetailPage;
