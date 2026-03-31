import { type LucideIcon } from "lucide-react";
import clsx from "clsx";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: "blue" | "green" | "yellow" | "red" | "purple";
}

const colorMap = {
  blue: {
    bg: "bg-blue-50",
    icon: "text-blue-600",
    iconBg: "bg-blue-100",
  },
  green: {
    bg: "bg-emerald-50",
    icon: "text-emerald-700",
    iconBg: "bg-emerald-100",
  },
  yellow: {
    bg: "bg-yellow-50",
    icon: "text-yellow-600",
    iconBg: "bg-yellow-100",
  },
  red: {
    bg: "bg-red-50",
    icon: "text-red-600",
    iconBg: "bg-red-100",
  },
  purple: {
    bg: "bg-purple-50",
    icon: "text-purple-600",
    iconBg: "bg-purple-100",
  },
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "blue",
}: StatsCardProps) {
  const colors = colorMap[color];

  return (
    <div className="card flex items-start gap-4">
      <div className={clsx("rounded-xl p-3", colors.iconBg)}>
        <Icon className={clsx("h-6 w-6", colors.icon)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-gray-400">{subtitle}</p>}
      </div>
    </div>
  );
}
