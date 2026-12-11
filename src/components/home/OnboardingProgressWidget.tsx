import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, ListChecks, ChevronDown, PartyPopper } from "lucide-react";
import { useGetPhases } from "@/services/api/milestone.api";

const stepRoute = (title: string): string | null => {
  const t = title.toLowerCase();
  if (t.includes("contract")) return "/intern/contract";
  if (t.includes("check-in") || t.includes("attendance")) return "/intern/time-tracking";
  if (t.includes("milestone") || t.includes("task")) return "/intern/milestones";
  if (t.includes("leave")) return "/intern/leave";
  if (t.includes("photo")) return "/intern/welcome-photos";
  return null;
};

const OnboardingProgressWidget = () => {
  const { data, isLoading } = useGetPhases();
  const [expanded, setExpanded] = useState(false);
  const phases = data?.data?.items || [];

  if (isLoading || phases.length === 0) return null;

  const steps = phases
    .slice()
    .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
    .flatMap((phase: any) => phase.checkpoints || []);

  if (steps.length === 0) return null;

  const completedCount = steps.filter((s: any) => s.status === "approved").length;
  const progressPct = Math.round((completedCount / steps.length) * 100);
  const allDone = completedCount === steps.length;
  const firstIncompleteIdx = steps.findIndex((s: any) => s.status !== "approved");

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ListChecks className="h-5 w-5" />
          Onboarding Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Progress bar + summary */}
        <div className="flex items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-sm font-medium tabular-nums text-muted-foreground">
            {completedCount}/{steps.length}
          </span>
        </div>

        {allDone ? (
          <div className="flex items-center justify-center gap-2 rounded-lg bg-green-50 dark:bg-green-950/30 py-4 text-sm font-medium text-green-700 dark:text-green-400">
            <PartyPopper className="h-4 w-4" />
            All onboarding steps completed!
          </div>
        ) : (
          <>
            {/* Current step highlight */}
            {firstIncompleteIdx >= 0 && (
              <CurrentStepCard step={steps[firstIncompleteIdx]} />
            )}

            {/* Expandable full list */}
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-between text-muted-foreground"
              onClick={() => setExpanded(!expanded)}
            >
              <span>{expanded ? "Hide" : "Show"} all {steps.length} steps</span>
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
            </Button>

            {expanded && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 animate-in fade-in-50 slide-in-from-top-2 duration-200">
                {steps.map((step: any, idx: number) => {
                  const done = step.status === "approved";
                  const isCurrent = idx === firstIncompleteIdx;
                  const route = !done ? stepRoute(step.title) : null;

                  const content = (
                    <div
                      className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                        isCurrent
                          ? "bg-primary/10 font-medium text-primary"
                          : done
                          ? "text-muted-foreground"
                          : "text-foreground hover:bg-muted/60"
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-600" />
                      ) : (
                        <Circle className={`h-3.5 w-3.5 shrink-0 ${isCurrent ? "text-primary" : "text-muted-foreground"}`} />
                      )}
                      <span className="truncate">{step.title}</span>
                    </div>
                  );

                  return route ? (
                    <Link key={step._id || idx} to={route}>{content}</Link>
                  ) : (
                    <div key={step._id || idx}>{content}</div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

const CurrentStepCard = ({ step }: { step: any }) => {
  const route = stepRoute(step.title);
  return (
    <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5">
      <div className="flex items-center gap-2 text-sm">
        <Circle className="h-3.5 w-3.5 shrink-0 text-primary" />
        <span className="font-medium">Next: {step.title}</span>
      </div>
      {route && (
        <Link to={route}>
          <Button variant="outline" size="sm" className="h-7 text-xs">Go</Button>
        </Link>
      )}
    </div>
  );
};

export default OnboardingProgressWidget;
