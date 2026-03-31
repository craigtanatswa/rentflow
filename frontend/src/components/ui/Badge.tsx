import { clsx } from "clsx";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "success" | "warning" | "danger" | "info" | "gray";
}

export function Badge({ children, variant = "gray" }: BadgeProps) {
  return (
    <span
      className={clsx("badge", {
        "badge-success": variant === "success",
        "badge-warning": variant === "warning",
        "badge-danger": variant === "danger",
        "badge-info": variant === "info",
        "badge-gray": variant === "gray",
      })}
    >
      {children}
    </span>
  );
}

export function UnitStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={status === "OCCUPIED" ? "success" : "gray"}>
      {status === "OCCUPIED" ? "Occupied" : "Vacant"}
    </Badge>
  );
}

export function LeaseStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={status === "ACTIVE" ? "success" : "gray"}>
      {status === "ACTIVE" ? "Active" : "Ended"}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={status === "PAID" ? "success" : "warning"}>
      {status === "PAID" ? "Paid" : "Pending"}
    </Badge>
  );
}

export function MaintenanceStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeProps["variant"] }> = {
    OPEN: { label: "Open", variant: "danger" },
    IN_PROGRESS: { label: "In Progress", variant: "warning" },
    RESOLVED: { label: "Resolved", variant: "success" },
  };
  const { label, variant } = map[status] ?? { label: status, variant: "gray" };
  return <Badge variant={variant}>{label}</Badge>;
}
