import { useGetVisibleLinks } from '@/services/api/link.api';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import type { ILinkBase } from "@/types/links.type";
import {
  AlignVerticalJustifyCenter,
  File,
  Github,
  Link2,
  Linkedin,
  Trello,
  User,
} from "lucide-react";
import LinkDialog from "./LinkDialog";

const iconPack: {
  [key: string]: React.ComponentType<any>;
} = {
  LINKEDIN: Linkedin,
  GITHUB: Github,
  PORTFOLIO: User,
  DOCUMENT: File,
  TRELLO: Trello,
  OTHER: AlignVerticalJustifyCenter,
};

const InternLinkSection = () => {
  const { data: quickLinksData } = useGetVisibleLinks();

  const quickLinksMap = quickLinksData?.items ? Object.entries(quickLinksData.items).reduce(
    (acc: Record<string, any>, [category, links]) => {
      const Icon = iconPack[category] || AlignVerticalJustifyCenter;

      acc[category] = {
        name: category,
        icon: Icon,
        links: links as ILinkBase[],
      };

      return acc;
    },
    {} as Record<string, any>
  ) : {};

  const hasLinks = Object.keys(quickLinksMap).length > 0;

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
          <div className="grid grid-cols-2 gap-3">
            {Object.values(quickLinksMap).map((linkGroup: any) => (
              <LinkDialog key={linkGroup.name} linkGroup={linkGroup} />
            ))}
          </div>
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
}

export default InternLinkSection