import type { InviteStatus } from "../types";

interface BadgeProps {
  status: InviteStatus;
}

export function Badge({ status }: BadgeProps) {
  const labelMap: Record<InviteStatus, string> = {
    valid: "VALID",
    expired: "EXP",
    invalid: "INV",
    duplicate: "DUP",
    joined: "JOINED",
    manual: "MANUAL",
    "manual-check-needed": "MANUAL",
    unknown: "UNK"
  };
  const className = status === "valid" || status === "joined" ? "badge-valid" : "badge-expired";

  return <div className={`badge ${className}`}>{labelMap[status]}</div>;
}
