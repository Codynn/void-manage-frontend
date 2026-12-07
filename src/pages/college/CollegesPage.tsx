import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, GraduationCap, ChevronRight, Pencil, Users } from "lucide-react";
import {
  useGetColleges,
  useCreateCollege,
  useUpdateCollege,
  useDeleteCollege,
} from "@/services/api/college.api";
import ConfirmDeleteDialog from "@/components/common/ConfirmDeleteDialog";
import type { ICollege, ICollegeFormData } from "@/types/college.type";
import toast from "react-hot-toast";

const emptyForm: ICollegeFormData = {
  name: "",
  shortName: "",
  address: "",
  contactPerson: "",
  contactEmail: "",
  contactPhone: "",
  mouSignedDate: "",
  mouExpiryDate: "",
  status: "active",
  notes: "",
};

const CollegesPage = () => {
  const navigate = useNavigate();
  const { data: colleges, isLoading } = useGetColleges();
  const { mutate: createCollege, isPending: isCreating } = useCreateCollege();
  const { mutate: updateCollege, isPending: isUpdating } = useUpdateCollege();
  const { mutate: deleteCollege } = useDeleteCollege();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ICollege | null>(null);
  const [form, setForm] = useState<ICollegeFormData>(emptyForm);

  const set = (field: keyof ICollegeFormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (college: ICollege, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(college);
    setForm({
      name: college.name,
      shortName: college.shortName || "",
      address: college.address || "",
      contactPerson: college.contactPerson || "",
      contactEmail: college.contactEmail || "",
      contactPhone: college.contactPhone || "",
      mouSignedDate: college.mouSignedDate ? college.mouSignedDate.slice(0, 10) : "",
      mouExpiryDate: college.mouExpiryDate ? college.mouExpiryDate.slice(0, 10) : "",
      status: college.status,
      notes: college.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    if (editing) {
      updateCollege(
        { id: editing._id, ...form },
        { onSuccess: () => { setDialogOpen(false); toast.success("College updated"); } }
      );
    } else {
      createCollege(form, { onSuccess: () => { setDialogOpen(false); toast.success("College added"); } });
    }
  };

  const statusColor = (s: string) => {
    if (s === "active") return "default";
    if (s === "expired") return "destructive";
    return "secondary";
  };

  return (
    <main className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <TitleHeader
          title="MOU Colleges"
          description="Manage partner colleges and their MOU agreements"
          link="/admin/dashboard"
        />
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Add College
        </Button>
      </div>

      {!isLoading && (!colleges || colleges.length === 0) && (
        <Card className="p-12 text-center text-muted-foreground">
          <GraduationCap className="h-10 w-10 mx-auto mb-3" />
          No colleges yet. Add a partner college to start tracking MOUs and interns.
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" />Add College
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(colleges || []).map((college) => (
          <Card
            key={college._id}
            className="p-5 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/admin/colleges/${college._id}`)}
          >
            <CardContent className="p-0 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  <div>
                    <h3 className="font-semibold">{college.name}</h3>
                    {college.shortName && (
                      <span className="text-xs text-muted-foreground">{college.shortName}</span>
                    )}
                  </div>
                </div>
                <Badge variant={statusColor(college.status)}>{college.status}</Badge>
              </div>

              {college.contactPerson && (
                <p className="text-sm text-muted-foreground">Contact: {college.contactPerson}</p>
              )}

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {college.activeInterns || 0} active interns
                </span>
              </div>

              {(college.mouSignedDate || college.mouExpiryDate) && (
                <p className="text-xs text-muted-foreground">
                  MOU: {college.mouSignedDate ? new Date(college.mouSignedDate).toLocaleDateString() : "—"}{" "}
                  → {college.mouExpiryDate ? new Date(college.mouExpiryDate).toLocaleDateString() : "—"}
                </p>
              )}

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={(e) => openEdit(college, e)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <div onClick={(e) => e.stopPropagation()}>
                    <ConfirmDeleteDialog
                      title={`Delete "${college.name}"?`}
                      description="This college and its MOU details will be permanently removed. Interns linked to this college must be reassigned first."
                      onConfirm={() => deleteCollege(college._id)}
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
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit College" : "Add College"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Basic Info */}
            <fieldset className="space-y-3 rounded-md border p-3">
              <legend className="text-xs font-medium text-muted-foreground px-1">Basic Info</legend>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Name *</label>
                  <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g., Tribhuvan University" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Short Name</label>
                  <Input value={form.shortName} onChange={(e) => set("shortName", e.target.value)} placeholder="e.g., TU" />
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

            {/* Contact */}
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

            {/* MOU Details */}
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
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={!form.name.trim() || isCreating || isUpdating}>
              {editing ? "Save Changes" : "Add College"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default CollegesPage;
