import { useGetLinks } from "@/services/api/link.api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import type { ILinkBase } from "@/types/links.type";
import { Link2 } from "lucide-react";
import CreateLinkDialog from "./CreateLinkDialog";
import QuickLinksList from "./QuickLinksList";

const LinkSection = () => {
  const { data: quickLinksData } = useGetLinks();

  const links: ILinkBase[] = quickLinksData?.items ?? [];
  const hasLinks = links.length > 0;

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
        <div className="space-y-1">
          <CardTitle className="text-foreground">Quick Links</CardTitle>
          <CardDescription className="text-muted-foreground">
            Drag to reorder • click to open
          </CardDescription>
        </div>
        <CreateLinkDialog />
      </CardHeader>

      <CardContent>
        {hasLinks ? (
          <QuickLinksList links={links} reorderable />
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Link2 className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium text-foreground mb-1">No quick links yet</p>
            <p className="text-xs text-muted-foreground">
              Create your first link to share resources with your team.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LinkSection;
