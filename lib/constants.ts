import { AppointmentStatus } from "@/lib/types"

export const STATUS_CONFIG: Record<
  AppointmentStatus,
  { label: string; color: string; bg: string; border: string }
> = {
  pendiente: {
    label: "Pendiente",
    color: "text-yellow-700",
    bg: "bg-yellow-50",
    border: "border-yellow-200",
  },
  confirmado: {
    label: "Confirmado",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
  },
  en_proceso: {
    label: "En proceso",
    color: "text-orange-700",
    bg: "bg-orange-50",
    border: "border-orange-200",
  },
  finalizado: {
    label: "Finalizado",
    color: "text-green-700",
    bg: "bg-green-50",
    border: "border-green-200",
  },
  cancelado: {
    label: "Cancelado",
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
  },
}

// Genera slots de 20 minutos: 8:00-12:00 y 13:00-17:00
export function generateTimeSlots(): { value: string; label: string }[] {
  const slots: { value: string; label: string }[] = []
  const ranges = [
    { start: 8 * 60, end: 12 * 60 },
    { start: 13 * 60, end: 17 * 60 },
  ]
  for (const { start, end } of ranges) {
    for (let min = start; min < end; min += 20) {
      const h = Math.floor(min / 60)
      const m = min % 60
      const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
      const ampm = h >= 12 ? "PM" : "AM"
      const h12 = h % 12 || 12
      const label = `${h12}:${String(m).padStart(2, "0")} ${ampm}`
      slots.push({ value, label })
    }
  }
  return slots
}

export const TIME_SLOTS = generateTimeSlots()

export function formatTime(time: string) {
  const [h, m] = time.split(":")
  const hour = parseInt(h)
  const ampm = hour >= 12 ? "PM" : "AM"
  const hour12 = hour % 12 || 12
  return `${hour12}:${m} ${ampm}`
}

export function formatDate(date: string) {
  const [year, month, day] = date.split("-").map(Number)
  const months = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"]
  return `${day} ${months[month - 1]} ${year}`
}

export function todayISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}
