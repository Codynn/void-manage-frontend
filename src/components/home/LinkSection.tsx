import { useGetLinks } from "@/services/api/link.api";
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
import CreateLinkDialog from "./CreateLinkDialog";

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

const LinkSection = () => {
  const { data: quickLinksData } = useGetLinks();

  const quickLinksMap =
    quickLinksData?.items?.reduce(
      (acc: Record<string, any>, link: ILinkBase) => {
        if (!acc[link.category]) {
          const Icon = iconPack[link.category] || AlignVerticalJustifyCenter;

          acc[link.category] = {
            name: link.category,
            icon: Icon,
            links: [],
          };
        }

        acc[link.category].links.push(link);
        return acc;
      },
      {}
    ) ?? {};

  const hasLinks = Object.keys(quickLinksMap).length > 0;

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
        <div className="space-y-1">
          <CardTitle className="text-foreground">Quick Links</CardTitle>
          <CardDescription className="text-muted-foreground">
            Access admin tools and resources
          </CardDescription>
        </div>
        <CreateLinkDialog />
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
              Create your first link to share resources with your team.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LinkSection;
