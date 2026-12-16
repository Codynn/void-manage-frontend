import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
}

const StatCard = ({ label, value, subtitle, icon: Icon }: Props) => (
  <div className="border-l-2 border-primary pl-3 py-1">
    <div className="flex items-center justify-between">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground/60" />}
    </div>
    <p className="text-2xl font-bold tracking-tight mt-0.5">{value}</p>
    {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
  </div>
);

export default StatCard;
