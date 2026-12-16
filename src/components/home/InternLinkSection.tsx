import { useGetVisibleLinks } from '@/services/api/link.api';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import type { ILinkBase } from "@/types/links.type";
import { Link2 } from "lucide-react";
import QuickLinksList from "./QuickLinksList";

const InternLinkSection = () => {
  const { data: quickLinksData } = useGetVisibleLinks();

  // Backend returns items grouped by category; flatten and sort by priority.
  const links: ILinkBase[] = quickLinksData?.items
    ? (Object.values(quickLinksData.items).flat() as ILinkBase[]).sort(
        (a, b) => (a.priority ?? 0) - (b.priority ?? 0)
      )
    : [];

  const hasLinks = links.length > 0;

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Quick Links</CardTitle>
        <CardDescription className="text-muted-foreground">
          Access available resources and tools
        </CardDescription>
      </CardHeader>

      <CardContent>
        {hasLinks ? (
          <QuickLinksList links={links} />
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Link2 className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium text-foreground mb-1">No quick links yet</p>
            <p className="text-xs text-muted-foreground">
              Your mentor or admin will share useful links here soon.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InternLinkSection;
