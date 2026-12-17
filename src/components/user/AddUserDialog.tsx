import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, LoaderCircle, FileSignature, ListChecks, CalendarDays, UserCheck, Clock, ArrowLeft, Shield, Users, GraduationCap, School } from "lucide-react";
import { useCreateUser, useGetUsers } from "@/services/api/user.api";
import type { IUserData } from "@/types/user.type";
import { useGetDepartments, useGetDepartmentById } from "@/services/api/department.api";
import { useGetContractTemplates } from "@/services/api/contract.api";
import { useGetPhaseTemplates } from "@/services/api/milestone.api";
import { useGetLeavePolicies } from "@/services/api/leavePolicy.api";
import { useGetColleges } from "@/services/api/college.api";
import { useGetBatches } from "@/services/api/batch.api";
import SelectWithCreate, { NONE_SENTINEL as NONE } from "@/components/common/SelectWithCreate";

const idOf = (value: any): string => {
  if (!value) return NONE;
  return typeof value === "object" ? value._id : value;
};

const ROLE_OPTIONS = [
  { value: "INTERN", label: "Intern", description: "Interns assigned to mentors with time tracking and milestones", icon: GraduationCap },
  { value: "MENTOR", label: "Mentor", description: "Mentors who guide and evaluate interns", icon: Users },
  { value: "ADMIN", label: "Admin", description: "Full system access to manage everything", icon: Shield },
  { value: "COLLEGE_REP", label: "College Representative", description: "College contact who can view their students' progress", icon: School },
];

const AddUserDialog = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    role: "",
  });
  const [departmentId, setDepartmentId] = useState<string>(NONE);
  const [collegeId, setCollegeId] = useState<string>(NONE);
  const [batchId, setBatchId] = useState<string>(NONE);
  const [mentorId, setMentorId] = useState<string>(NONE);
  const [startDate, setStartDate] = useState("");
  const [duration, setDuration] = useState("");
  const [contractTemplate, setContractTemplate] = useState(NONE);
  const [phaseTemplate, setPhaseTemplate] = useState(NONE);
  const [leavePolicy, setLeavePolicy] = useState(NONE);

  const createUserMutation = useCreateUser();
  const { data: departments } = useGetDepartments();
  const { data: usersResponse } = useGetUsers();
  const mentors = (usersResponse?.items || []).filter((u: IUserData) => u.role === "MENTOR" || u.role === "ADMIN");
  const { data: department } = useGetDepartmentById(departmentId !== NONE ? departmentId : undefined);
  const { data: contractTemplates } = useGetContractTemplates();
  const { data: phaseTemplates } = useGetPhaseTemplates();
  const { data: leavePolicies } = useGetLeavePolicies();
  const { data: colleges } = useGetColleges();
  const { data: batches } = useGetBatches();

  const role = formData.role;
  const showDepartment = role === "INTERN" || role === "MENTOR";
  const showCollege = role === "INTERN" || role === "COLLEGE_REP";
  const showBatch = role === "INTERN";
  const showMentor = role === "INTERN";
  const showDates = role === "INTERN";
  const showTemplates = role === "INTERN" || role === "MENTOR";
  const collegeRequired = role === "COLLEGE_REP";

  useEffect(() => {
    if (!department) {
      setContractTemplate(NONE);
      setPhaseTemplate(NONE);
      setLeavePolicy(NONE);
      return;
    }
    const mapping = department.roleTemplates?.find((rt) => rt.role === formData.role);
    setContractTemplate(idOf(mapping?.contractTemplate));
    setPhaseTemplate(idOf(mapping?.phaseTemplate));
    setLeavePolicy(idOf(mapping?.leavePolicy));
  }, [department, formData.role]);

  const resetForm = () => {
    setStep(1);
    setError("");
    setFormData({ email: "", username: "", role: "" });
    setDepartmentId(NONE);
    setCollegeId(NONE);
    setBatchId(NONE);
    setMentorId(NONE);
    setStartDate("");
    setDuration("");
    setContractTemplate(NONE);
    setPhaseTemplate(NONE);
    setLeavePolicy(NONE);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.username || !formData.role) {
      setError("Please fill in all required fields");
      return;
    }
    if (collegeRequired && collegeId === NONE) {
      setError("College is required for college representatives");
      return;
    }

    try {
      const selectedMentor = mentorId !== NONE ? mentors.find((m: IUserData) => m._id === mentorId) : null;
      await createUserMutation.mutateAsync({
        ...formData,
        department: showDepartment && departmentId !== NONE ? departmentId : undefined,
        college: showCollege && collegeId !== NONE ? collegeId : undefined,
        batch: showBatch && batchId !== NONE ? batchId : undefined,
        mentorUsername: showMentor ? selectedMentor?.username || undefined : undefined,
        startDate: showDates ? startDate || undefined : undefined,
        duration: showDates && duration ? Number(duration) : undefined,
        contractTemplate: showTemplates && contractTemplate !== NONE ? contractTemplate : null,
        phaseTemplate: showTemplates && phaseTemplate !== NONE ? phaseTemplate : null,
        leavePolicy: showTemplates && leavePolicy !== NONE ? leavePolicy : null,
      });
      setOpen(false);
      resetForm();
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to create user");
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const selectRole = (roleValue: string) => {
    setFormData(prev => ({ ...prev, role: roleValue }));
    setStep(2);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add New User
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[640px] max-h-[85vh] overflow-y-auto">
        {step === 1 ? (
          <>
            <DialogHeader>
              <DialogTitle>Select User Type</DialogTitle>
              <DialogDescription>
                Choose the role for the new user. This determines which fields are available.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3 py-2">
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => selectRole(opt.value)}
                    className="flex flex-col items-center gap-2 rounded-lg border-2 border-transparent bg-muted/50 p-4 text-center transition-all hover:border-primary hover:bg-primary/5"
                  >
                    <Icon className="h-8 w-8 text-primary" />
                    <span className="font-medium text-sm">{opt.label}</span>
                    <span className="text-xs text-muted-foreground leading-tight">{opt.description}</span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <DialogTitle>
                    Add {ROLE_OPTIONS.find((r) => r.value === role)?.label}
                  </DialogTitle>
                  <DialogDescription>
                    A temporary password will be generated and emailed to them.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username *</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter username"
                    value={formData.username}
                    onChange={(e) => handleInputChange("username", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    required
                  />
                </div>
              </div>

              {(showDepartment || showCollege) && (
                <div className="grid grid-cols-2 gap-4">
                  {showDepartment && (
                    <div className="space-y-2">
                      <Label>Department</Label>
                      <Select value={departmentId} onValueChange={setDepartmentId}>
                        <SelectTrigger>
                          <SelectValue placeholder="None" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NONE}>None</SelectItem>
                          {departments?.map((d) => (
                            <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {showCollege && (
                    <div className="space-y-2">
                      <Label>College (MOU) {collegeRequired && "*"}</Label>
                      <Select value={collegeId} onValueChange={setCollegeId}>
                        <SelectTrigger>
                          <SelectValue placeholder="None" />
                        </SelectTrigger>
                        <SelectContent>
                          {!collegeRequired && <SelectItem value={NONE}>None</SelectItem>}
                          {colleges?.filter((c) => c.status === "active").map((c) => (
                            <SelectItem key={c._id} value={c._id}>
                              {c.name}{c.shortName ? ` (${c.shortName})` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              )}

              {showBatch && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Batch</Label>
                    <Select value={batchId} onValueChange={setBatchId}>
                      <SelectTrigger>
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE}>None</SelectItem>
                        {batches?.map((b) => (
                          <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div /> {/* spacer */}
                </div>
              )}

              {(showMentor || showDates) && (
                <div className="grid grid-cols-3 gap-4">
                  {showMentor && (
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1.5"><UserCheck className="h-3.5 w-3.5" />Mentor</Label>
                      <Select value={mentorId} onValueChange={setMentorId}>
                        <SelectTrigger>
                          <SelectValue placeholder="None" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NONE}>None</SelectItem>
                          {mentors.map((m: IUserData) => (
                            <SelectItem key={m._id} value={m._id}>{m.username}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {showDates && (
                    <>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />Start Date</Label>
                        <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Duration (days)</Label>
                        <Input type="number" min={1} placeholder="90" value={duration} onChange={(e) => setDuration(e.target.value)} />
                      </div>
                    </>
                  )}
                </div>
              )}

              {showTemplates && (
                <div className="rounded-md border p-3 space-y-3">
                  <p className="text-xs text-muted-foreground">
                    {departmentId !== NONE
                      ? "Preloaded from this department's role defaults - change any before creating."
                      : "Pick a department to preload defaults, or choose directly."}
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-medium">
                        <FileSignature className="h-3.5 w-3.5" />Contract Template
                      </div>
                      <SelectWithCreate
                        value={contractTemplate}
                        onChange={setContractTemplate}
                        items={(contractTemplates?.items || []).map((c: any) => ({ _id: c._id, label: c.title }))}
                        createLabel="Create new contract template"
                        onCreate={() => navigate("/admin/contract/create")}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-medium">
                        <ListChecks className="h-3.5 w-3.5" />Phase Template
                      </div>
                      <SelectWithCreate
                        value={phaseTemplate}
                        onChange={setPhaseTemplate}
                        items={(phaseTemplates || []).map((p: any) => ({ _id: p._id, label: p.name }))}
                        createLabel="Create new phase template"
                        onCreate={() => navigate("/admin/milestones/create-template")}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-medium">
                        <CalendarDays className="h-3.5 w-3.5" />Leave Policy
                      </div>
                      <SelectWithCreate
                        value={leavePolicy}
                        onChange={setLeavePolicy}
                        items={(leavePolicies || []).map((p) => ({ _id: p._id, label: p.name }))}
                        createLabel="Create new leave policy"
                        onCreate={() => navigate("/admin/leave-policies")}
                      />
                    </div>
                  </div>
                </div>
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  disabled={createUserMutation.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createUserMutation.isPending}>
                  {createUserMutation.isPending ? (
                    <>
                      <LoaderCircle className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create User"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AddUserDialog;
