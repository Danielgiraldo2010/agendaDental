"use client"

interface StatsCardProps {
  label: string
  value: number
  color: string
  bg: string
  border: string
}

export function StatsCard({ label, value, color, bg, border }: StatsCardProps) {
  return (
    <div className={`rounded-xl border ${border} ${bg} px-4 py-3 flex flex-col gap-1`}>
      <span className={`text-2xl font-bold ${color}`}>{value}</span>
      <span className="text-xs text-slate-500 font-medium">{label}</span>
    </div>
  )
}
