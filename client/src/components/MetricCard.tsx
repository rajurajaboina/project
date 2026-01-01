import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight, type LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: number;
  icon: LucideIcon;
  color?: "primary" | "secondary" | "accent" | "green" | "orange";
}

export function MetricCard({ title, value, trend, icon: Icon, color = "primary" }: MetricCardProps) {
  const colorMap = {
    primary: "text-primary bg-primary/10",
    secondary: "text-blue-500 bg-blue-500/10",
    accent: "text-purple-500 bg-purple-500/10",
    green: "text-emerald-500 bg-emerald-500/10",
    orange: "text-orange-500 bg-orange-500/10",
  };

  return (
    <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <h3 className="text-2xl font-bold font-display tracking-tight text-foreground">{value}</h3>
        </div>
        <div className={cn("p-3 rounded-xl transition-all duration-300 group-hover:scale-110", colorMap[color])}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      
      {trend !== undefined && (
        <div className="flex items-center gap-2 text-sm">
          <span className={cn(
            "flex items-center font-medium px-2 py-0.5 rounded-full text-xs",
            trend >= 0 ? "text-emerald-600 bg-emerald-100 dark:bg-emerald-500/20" : "text-destructive bg-destructive/10"
          )}>
            {trend >= 0 ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
            {Math.abs(trend)}%
          </span>
          <span className="text-muted-foreground text-xs">from last month</span>
        </div>
      )}
    </div>
  );
}
