import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Clock,
  CalendarDays,
  FolderKanban,
  Flag,
  DoorOpen,
  GraduationCap,
} from "lucide-react";

const TABS = [
  { label: "Overview", href: "/admin/analytics", icon: LayoutDashboard, end: true },
  { label: "Attendance", href: "/admin/analytics/attendance", icon: Clock },
  { label: "Leaves", href: "/admin/analytics/leaves", icon: CalendarDays },
  { label: "Projects", href: "/admin/analytics/projects", icon: FolderKanban },
  { label: "Milestones", href: "/admin/analytics/milestones", icon: Flag },
  { label: "Spaces", href: "/admin/analytics/spaces", icon: DoorOpen },
  { label: "Marks", href: "/admin/analytics/marks", icon: GraduationCap },
];

const AnalyticsSubNav = () => (
  <nav className="flex gap-1 overflow-x-auto border-b pb-px">
    {TABS.map(({ label, href, icon: Icon, end }) => (
      <NavLink
        key={href}
        to={href}
        end={end}
        className={({ isActive }) =>
          cn(
            "flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-t-md whitespace-nowrap transition-colors",
            isActive
              ? "border-b-2 border-primary text-primary bg-primary/5"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
          )
        }
      >
        <Icon className="h-3.5 w-3.5" />
        {label}
      </NavLink>
    ))}
  </nav>
);

export default AnalyticsSubNav;
