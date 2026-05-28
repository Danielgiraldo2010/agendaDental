"use client"

import { AppointmentStatus } from "@/lib/types"
import { STATUS_CONFIG } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: AppointmentStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        config.bg,
        config.color,
        config.border,
        className
      )}
    >
      {config.label}
    </span>
  )
}
