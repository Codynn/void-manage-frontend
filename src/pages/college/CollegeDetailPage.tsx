import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  useGetCollegeById, useUpdateCollege, useDeleteCollege,
} from "@/services/api/college.api";
import AssignInternDialog from "@/components/common/AssignInternDialog";
import ConfirmDeleteDialog from "@/components/common/ConfirmDeleteDialog";
import { GraduationCap, Mail, Phone, MapPin, Calendar, User, Pencil } from "lucide-react";
import type { ICollegeFormData } from "@/types/college.type";
import toast from "react-hot-toast";

const emptyForm: ICollegeFormData = {
  name: "", shortName: "", address: "", contactPerson: "",
  contactEmail: "", contactPhone: "", mouSignedDate: "",
  mouExpiryDate: "", status: "active", notes: "",
};

const CollegeDetailPage = () => {
  const { collegeId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useGetCollegeById(collegeId);
  const { mutate: updateCollege, isPending: isUpdating } = useUpdateCollege();
  const { mutate: deleteCollege } = useDeleteCollege();

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<ICollegeFormData>(emptyForm);

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!data) return <div className="p-6">College not found</div>;

  const openEdit = () => {
    setForm({
      name: data.name,
      shortName: data.shortName || "",
      address: data.address || "",
      contactPerson: data.contactPerson || "",
      contactEmail: data.contactEmail || "",
      contactPhone: data.contactPhone || "",
      mouSignedDate: data.mouSignedDate ? data.mouSignedDate.slice(0, 10) : "",
      mouExpiryDate: data.mouExpiryDate ? data.mouExpiryDate.slice(0, 10) : "",
      status: data.status,
      notes: data.notes || "",
    });
    setEditOpen(true);
  };

  const set = (field: keyof ICollegeFormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleUpdate = () => {
    if (!form.name.trim()) return;
    updateCollege(
      { id: data._id, ...form },
      { onSuccess: () => { setEditOpen(false); toast.success("College updated"); } }
    );
  };

  const handleDelete = () => {
    deleteCollege(data._id, {
      onSuccess: () => { toast.success("College deleted"); navigate("/admin/colleges"); },
    });
  };

  const batches = [...new Set((data.interns || []).map((i: any) => typeof i.batch === "object" ? i.batch?.name : i.batch).filter(Boolean))].sort();

  return (
    <main className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <TitleHeader title={data.name} description={data.shortName || "College details"} link="/admin/colleges" />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={openEdit} className="gap-1.5">
            <Pencil className="h-3.5 w-3.5" />Edit
          </Button>
          <ConfirmDeleteDialog
            title={`Delete "${data.name}"?`}
            description="This college and its MOU details will be permanently removed. Interns linked to this college must be reassigned first."
            onConfirm={handleDelete}
            trigger={<Button variant="destructive" size="sm">Delete</Button>}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Contact Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {data.contactPerson && <p className="flex items-center gap-2"><User className="h-3.5 w-3.5" />{data.contactPerson}</p>}
            {data.contactEmail && <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{data.contactEmail}</p>}
            {data.contactPhone && <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{data.contactPhone}</p>}
            {data.address && <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{data.address}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">MOU Details</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Badge variant={data.status === "active" ? "default" : data.status === "expired" ? "destructive" : "secondary"}>
              {data.status}
            </Badge>
            {data.mouSignedDate && <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />Signed: {new Date(data.mouSignedDate).toLocaleDateString()}</p>}
            {data.mouExpiryDate && <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />Expires: {new Date(data.mouExpiryDate).toLocaleDateString()}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Statistics</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total interns: <strong>{data.interns?.length || 0}</strong></p>
            <p>Active: <strong>{data.interns?.filter((i: any) => !i.archived).length || 0}</strong></p>
            <p>Batches: <strong>{batches.length}</strong></p>
          </CardContent>
        </Card>
      </div>

      {data.notes && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground">{data.notes}</p></CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2"><GraduationCap className="h-4 w-4" />Interns from {data.name}</CardTitle>
            <AssignInternDialog entityId={data._id} entityName={data.name} field="college" invalidateKey="college" />
          </div>
        </CardHeader>
        <CardContent>
          {(!data.interns || data.interns.length === 0) ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground text-sm mb-3">No interns linked to this college yet.</p>
              <div className="flex items-center justify-center gap-2">
                <AssignInternDialog entityId={data._id} entityName={data.name} field="college" invalidateKey="college" />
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
                    <th className="pb-2 pr-4">Batch</th>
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
                      <td className="py-2 pr-4">{typeof intern.batch === "object" ? intern.batch?.name : intern.batch || "—"}</td>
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
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit College</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <fieldset className="space-y-3 rounded-md border p-3">
              <legend className="text-xs font-medium text-muted-foreground px-1">Basic Info</legend>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Name *</label>
                  <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Short Name</label>
                  <Input value={form.shortName} onChange={(e) => set("shortName", e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Address</label>
                <Input value={form.address} onChange={(e) => set("address", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Status</label>
                <Select value={form.status} onValueChange={(v) => set("status", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </fieldset>
            <fieldset className="space-y-3 rounded-md border p-3">
              <legend className="text-xs font-medium text-muted-foreground px-1">Contact Person</legend>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Name</label>
                  <Input value={form.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Email</label>
                  <Input value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} type="email" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Phone</label>
                <Input value={form.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
              </div>
            </fieldset>
            <fieldset className="space-y-3 rounded-md border p-3">
              <legend className="text-xs font-medium text-muted-foreground px-1">MOU Details</legend>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Signed Date</label>
                  <Input type="date" value={form.mouSignedDate} onChange={(e) => set("mouSignedDate", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Expiry Date</label>
                  <Input type="date" value={form.mouExpiryDate} onChange={(e) => set("mouExpiryDate", e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Notes</label>
                <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
              </div>
            </fieldset>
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

export default CollegeDetailPage;
