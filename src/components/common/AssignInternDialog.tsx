import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { UserPlus, LoaderCircle, Search, Check } from "lucide-react";
import { useGetUsers, useUpdateUser } from "@/services/api/user.api";
import { useQueryClient } from "@tanstack/react-query";
import type { IUserData } from "@/types/user.type";

interface AssignInternDialogProps {
  entityId: string;
  entityName: string;
  field: "college" | "batch";
  invalidateKey: string;
}

const AssignInternDialog = ({
  entityId,
  entityName,
  field,
  invalidateKey,
}: AssignInternDialogProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const { data: usersResponse } = useGetUsers();
  const { mutateAsync: updateUser } = useUpdateUser();
  const queryClient = useQueryClient();

  const interns = useMemo(() => {
    const all = (usersResponse?.items || []).filter(
      (u: IUserData) => u.role === "INTERN",
    );
    if (!search) return all;
    const q = search.toLowerCase();
    return all.filter(
      (u: IUserData) =>
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
    );
  }, [usersResponse, search]);

  const getEntityName = (intern: IUserData) => {
    const val = intern[field];
    if (!val) return null;
    if (typeof val === "object" && val !== null) return val.name;
    return null;
  };

  const isCurrentlyAssigned = (intern: IUserData) => {
    const val = intern[field];
    if (!val) return false;
    const id = typeof val === "object" && val !== null ? val._id : val;
    return id === entityId;
  };

  const handleAssign = async (intern: IUserData) => {
    setAssigningId(intern._id);
    try {
      await updateUser({ ...intern, [field]: entityId } as Partial<IUserData>);
      queryClient.invalidateQueries({ queryKey: [invalidateKey] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch {
      // silent
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <UserPlus className="h-3.5 w-3.5 mr-1.5" />
          Assign Intern
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[480px] flex flex-col px-3">
        <SheetHeader>
          <SheetTitle>Assign Intern</SheetTitle>
          <SheetDescription>
            Select an intern to assign to{" "}
            <span className="font-medium">{entityName}</span>
          </SheetDescription>
        </SheetHeader>

        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex-1 overflow-y-auto mt-4 -mx-2 px-2 space-y-1">
          {interns.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">
              No interns found
            </p>
          ) : (
            interns.map((intern: IUserData) => {
              const assigned = isCurrentlyAssigned(intern);
              const currentEntity = getEntityName(intern);
              const isLoading = assigningId === intern._id;

              return (
                <div
                  key={intern._id}
                  className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                    {intern.username.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {intern.username}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {intern.email}
                    </p>
                    {currentEntity && (
                      <Badge
                        variant={assigned ? "default" : "secondary"}
                        className="mt-1 text-[10px] px-1.5 py-0"
                      >
                        {assigned ? "Current" : currentEntity}
                      </Badge>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant={assigned ? "secondary" : "default"}
                    disabled={isLoading || assigned}
                    onClick={() => handleAssign(intern)}
                    className="shrink-0"
                  >
                    {isLoading ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : assigned ? (
                      <>
                        <Check className="h-3.5 w-3.5 mr-1" />
                        Assigned
                      </>
                    ) : (
                      "Assign"
                    )}
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default AssignInternDialog;
