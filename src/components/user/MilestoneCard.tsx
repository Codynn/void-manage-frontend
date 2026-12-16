import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, ChevronDown } from "lucide-react";
import CheckpointsList from "./CheckpointsList";
import { cn } from "@/lib/utils";

interface Checkpoint {
  name: string;
  isCompleted: boolean;
}

interface Milestone {
  id: string;
  phase: string;
  days: string;
  interns: string[];
  completionRate: number;
  checkpoints: Checkpoint[];
}

interface MilestoneCardProps {
  milestone: Milestone;
  onCheckpointChange: (milestoneId: string, checkpointIndex: number, isCompleted: boolean) => void;
  onSaveProgress: (milestoneId: string) => void;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  defaultOpen?: boolean;
}

const MilestoneCard = ({
  milestone,
  onCheckpointChange,
  onSaveProgress,
  isSaving,
  hasUnsavedChanges,
  defaultOpen = false,
}: MilestoneCardProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Card className="bg-muted border-border">
      <CardHeader
        className="cursor-pointer select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-foreground text-lg">
              {milestone.phase}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {milestone.days} • {milestone.interns.length} interns
            </CardDescription>
            <Progress value={milestone.completionRate} className="h-2 mt-2" />
          </div>
          <div className="flex items-center gap-2 ml-3">
            <Badge className="bg-primary text-primary-foreground">
              {milestone.completionRate}% Complete
            </Badge>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                isOpen && "rotate-180"
              )}
            />
          </div>
        </div>
      </CardHeader>
      {isOpen && (
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <CheckpointsList
              checkpoints={milestone.checkpoints}
              milestoneId={milestone.id}
              onCheckpointChange={onCheckpointChange}
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              className="bg-primary text-primary-foreground"
              onClick={() => onSaveProgress(milestone.id)}
              disabled={isSaving || !hasUnsavedChanges}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              {isSaving ? "Saving..." : "Save Progress"}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default MilestoneCard;
