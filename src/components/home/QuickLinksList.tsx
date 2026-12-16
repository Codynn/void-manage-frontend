import { useEffect, useMemo, useState } from "react";
import { ExternalLink, GripVertical, Clock } from "lucide-react";
import type { ILinkBase } from "@/types/links.type";
import { getLinkIcon } from "./linkIcons";
import { recordLinkClick, getRecentLinkIds } from "@/lib/recentLinks";
import { useReorderLinks } from "@/services/api/link.api";
import { cn } from "@/lib/utils";

interface QuickLinksListProps {
  links: ILinkBase[];
  reorderable?: boolean;
}

const openLink = (link: ILinkBase) => {
  recordLinkClick(link._id);
  window.open(link.url, "_blank", "noopener,noreferrer");
};

const LinkButton = ({
  link,
  onOpen,
}: {
  link: ILinkBase;
  onOpen: (link: ILinkBase) => void;
}) => {
  const Icon = getLinkIcon(link.category);
  return (
    <button
      type="button"
      onClick={() => onOpen(link)}
      className="group flex w-full items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
    >
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate font-medium text-foreground">{link.title}</span>
      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
};

const QuickLinksList = ({ links, reorderable = false }: QuickLinksListProps) => {
  const { mutate: reorderLinks } = useReorderLinks();
  const [order, setOrder] = useState<ILinkBase[]>(links);
  const [dragId, setDragId] = useState<string | null>(null);
  const [recentTick, setRecentTick] = useState(0);

  useEffect(() => {
    setOrder(links);
  }, [links]);

  const recentLinks = useMemo(() => {
    const ids = getRecentLinkIds(order.map((l) => l._id));
    const byId = new Map(order.map((l) => [l._id, l]));
    return ids.map((id) => byId.get(id)!).filter(Boolean);
    // recentTick forces recompute after a click
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, recentTick]);

  const handleOpen = (link: ILinkBase) => {
    openLink(link);
    setRecentTick((t) => t + 1);
  };

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const from = order.findIndex((l) => l._id === dragId);
    const to = order.findIndex((l) => l._id === targetId);
    if (from === -1 || to === -1) return;
    const next = [...order];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setOrder(next);
    setDragId(null);
    reorderLinks(next.map((l) => l._id));
  };

  return (
    <div className="space-y-4">
      {recentLinks.length > 0 && (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Recently used
          </p>
          <div className="grid grid-cols-2 gap-2">
            {recentLinks.map((link) => (
              <LinkButton key={`recent-${link._id}`} link={link} onOpen={handleOpen} />
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        {recentLinks.length > 0 && (
          <p className="text-xs font-medium text-muted-foreground">All links</p>
        )}
        <div className="space-y-1.5">
          {order.map((link) => (
            <div
              key={link._id}
              draggable={reorderable}
              onDragStart={() => reorderable && setDragId(link._id)}
              onDragOver={(e) => reorderable && e.preventDefault()}
              onDrop={() => reorderable && handleDrop(link._id)}
              className={cn(
                "flex items-center gap-1",
                reorderable && dragId === link._id && "opacity-50"
              )}
            >
              {reorderable && (
                <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground/50 active:cursor-grabbing" />
              )}
              <div className="min-w-0 flex-1">
                <LinkButton link={link} onOpen={handleOpen} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuickLinksList;
