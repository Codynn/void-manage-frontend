import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useAssignTaskToIntern,
  useAssignTaskToMentor,
  useAssignableInterns,
  useAssignableMentors,
} from "@/services/api/checklist.api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ListTodo } from "lucide-react";
import toast from "react-hot-toast";

const AssignTaskPage = () => {
  const navigate = useNavigate();
  const [assignType, setAssignType] = useState<"intern" | "mentor">("intern");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [mandatory, setMandatory] = useState(true);
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const { data: interns = [], isLoading: loadingInterns } = useAssignableInterns();
  const { data: mentors = [], isLoading: loadingMentors } = useAssignableMentors();

  const assignToIntern = useAssignTaskToIntern();
  const assignToMentor = useAssignTaskToMentor();

  const assignees = assignType === "intern" ? interns : mentors;
  const isLoadingAssignees = assignType === "intern" ? loadingInterns : loadingMentors;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !assigneeId) {
      toast.error("Task name and assignee are required");
      return;
    }

    const taskData = {
      name,
      description,
      mandatory,
      dueDate: dueDate || undefined,
    };

    if (assignType === "intern") {
      assignToIntern.mutate(
        { ...taskData, internId: assigneeId },
        {
          onSuccess: () => {
            toast.success("Task assigned successfully");
            setName("");
            setDescription("");
            setAssigneeId("");
            setDueDate("");
          },
        }
      );
    } else {
      assignToMentor.mutate(
        { ...taskData, mentorId: assigneeId },
        {
          onSuccess: () => {
            toast.success("Task assigned successfully");
            setName("");
            setDescription("");
            setAssigneeId("");
            setDueDate("");
          },
        }
      );
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="h-8 w-8 p-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Assign Task</h1>
          <p className="text-sm text-muted-foreground">Assign a task to an individual intern or mentor</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListTodo className="h-5 w-5" />
            Task Details
          </CardTitle>
          <CardDescription>Fill in the task details and select who to assign it to</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Assign to role</Label>
                <Select
                  value={assignType}
                  onValueChange={(value: "intern" | "mentor") => {
                    setAssignType(value);
                    setAssigneeId("");
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="intern">Intern</SelectItem>
                    <SelectItem value="mentor">Mentor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Select {assignType === "intern" ? "Intern" : "Mentor"} *</Label>
                <Select value={assigneeId} onValueChange={setAssigneeId} disabled={isLoadingAssignees}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={`Select ${assignType}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {assignees.length === 0 ? (
                      <div className="p-2 text-sm text-muted-foreground">No {assignType}s available</div>
                    ) : (
                      assignees.map((person: any) => (
                        <SelectItem key={person._id} value={person._id}>
                          {person.username} ({person.email})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Task Name *</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter task name"
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Optional task description"
                rows={3}
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full" />
              </div>

              <div className="flex items-end pb-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={mandatory}
                    onChange={e => setMandatory(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  Mandatory task
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" disabled={assignToIntern.isPending || assignToMentor.isPending}>
                {assignToIntern.isPending || assignToMentor.isPending ? "Assigning..." : "Assign Task"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AssignTaskPage;
