import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { ArrowLeft, Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

interface TitleHeaderProps {
  title: string;
  description?: string;
  link?: string;
}

const TitleHeader = ({ title, description, link }: TitleHeaderProps) => {
  const navigate = useNavigate();
  return (
    <header className="flex items-center gap-8">
      <Button
        onClick={() => (link ? navigate(link) : navigate(-1))}
        variant="outline"
        className="shadow-none"
        size="lg"
      >
        <ArrowLeft />
      </Button>
      <div className="flex items-center gap-2">
        <h1 className="text-4xl font-bold">{title}</h1>
        {description && (
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-4 w-4 text-muted-foreground/50 hover:text-muted-foreground transition-colors cursor-help shrink-0" />
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs text-sm">
                {description}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
    </header>
  );
};

export default TitleHeader;
