import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { UserPlus, LoaderCircle } from "lucide-react";
import { useGetUsers, useUpdateUser } from "@/services/api/user.api";
import { useQueryClient } from "@tanstack/react-query";
import type { IUserData } from "@/types/user.type";

interface AssignInternDialogProps {
  entityId: string;
  entityName: string;
  field: "college" | "batch";
  invalidateKey: string;
}

const AssignInternDialog = ({ entityId, entityName, field, invalidateKey }: AssignInternDialogProps) => {
  const [open, setOpen] = useState(false);
  const [selectedIntern, setSelectedIntern] = useState("");
  const { data: usersResponse } = useGetUsers();
  const { mutateAsync: updateUser, isPending } = useUpdateUser();
  const queryClient = useQueryClient();

  const interns = (usersResponse?.items || []).filter((u: IUserData) => u.role === "INTERN");

  const handleAssign = async () => {
    if (!selectedIntern) return;
    const intern = interns.find((i: IUserData) => i._id === selectedIntern);
    if (!intern) return;

    try {
      await updateUser({ ...intern, [field]: entityId } as Partial<IUserData>);
      queryClient.invalidateQueries({ queryKey: [invalidateKey] });
      setOpen(false);
      setSelectedIntern("");
    } catch {}
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UserPlus className="h-3.5 w-3.5 mr-1.5" />
          Assign Intern
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Intern</DialogTitle>
          <DialogDescription>Select an intern to assign to {entityName}.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label>Select Intern</Label>
          <Select value={selectedIntern} onValueChange={setSelectedIntern}>
            <SelectTrigger className="w-full cursor-pointer">
              <SelectValue placeholder="Choose an intern" />
            </SelectTrigger>
            <SelectContent>
              {interns.map((intern: IUserData) => (
                <SelectItem key={intern._id} value={intern._id}>
                  {intern.username} ({intern.email})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>Cancel</Button>
          <Button onClick={handleAssign} disabled={isPending || !selectedIntern}>
            {isPending ? <><LoaderCircle className="h-4 w-4 mr-2 animate-spin" />Assigning...</> : "Assign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AssignInternDialog;
