"use client"

import { Appointment, AppointmentStatus } from "@/lib/types"
import { STATUS_CONFIG, formatTime, todayISO } from "@/lib/constants"
import { StatusBadge } from "./StatusBadge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2, Plus } from "lucide-react"

interface WeekViewProps {
  weekDays: { iso: string; label: string; short: string; dayNum: string }[]
  appointments: Appointment[]
  onEdit: (appointment: Appointment) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: AppointmentStatus) => void
  onNewAppointment: (date: string) => void
}

export function WeekView({
  weekDays,
  appointments,
  onEdit,
  onDelete,
  onStatusChange,
  onNewAppointment,
}: WeekViewProps) {
  const today = todayISO()

  function getAppointmentsForDay(iso: string) {
    return appointments.filter((a) => a.appointment_date === iso)
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
      {weekDays.map((day) => {
        const dayApts = getAppointmentsForDay(day.iso)
        const isToday = day.iso === today
        const isPast = day.iso < today

        return (
          <div
            key={day.iso}
            className={`rounded-xl border flex flex-col min-h-[180px] ${
              isToday
                ? "border-blue-400 bg-blue-50/40 shadow-md"
                : "border-slate-200 bg-white"
            }`}
          >
            {/* Header del día */}
            <div
              className={`px-3 py-2 rounded-t-xl flex items-center justify-between ${
                isToday ? "bg-blue-600" : isPast ? "bg-slate-100" : "bg-slate-50"
              }`}
            >
              <div>
                <p className={`text-xs font-medium uppercase tracking-wide ${isToday ? "text-blue-100" : "text-slate-400"}`}>
                  {day.short}
                </p>
                <p className={`text-lg font-bold leading-none ${isToday ? "text-white" : isPast ? "text-slate-400" : "text-slate-700"}`}>
                  {day.dayNum}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {dayApts.length > 0 && (
                  <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                    isToday ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"
                  }`}>
                    {dayApts.length}
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-6 w-6 ${isToday ? "text-white hover:bg-white/20" : "text-slate-400 hover:text-blue-600 hover:bg-blue-50"}`}
                  onClick={() => onNewAppointment(day.iso)}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Citas del día */}
            <div className="flex-1 p-2 space-y-1.5 overflow-y-auto max-h-[320px]">
              {dayApts.length === 0 ? (
                <p className="text-xs text-slate-300 text-center pt-4">Sin citas</p>
              ) : (
                dayApts.map((apt) => (
                  <div
                    key={apt.id}
                    className={`rounded-lg p-2 border text-xs ${STATUS_CONFIG[apt.status].bg} ${STATUS_CONFIG[apt.status].border}`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className={`font-mono font-bold ${STATUS_CONFIG[apt.status].color}`}>
                        {formatTime(apt.appointment_time)}
                      </span>
                      <div className="flex gap-0.5 shrink-0">
                        <button
                          onClick={() => onEdit(apt)}
                          className="p-0.5 rounded hover:bg-white/60 text-slate-500 hover:text-blue-600"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => onDelete(apt.id)}
                          className="p-0.5 rounded hover:bg-white/60 text-slate-500 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <p className="font-semibold text-slate-700 truncate leading-tight">
                      {apt.patient_name}
                    </p>
                    <p className="text-slate-500 truncate">{apt.procedure}</p>
                    <div className="mt-1.5">
                      <Select
                        value={apt.status}
                        onValueChange={(val) => onStatusChange(apt.id, val as AppointmentStatus)}
                      >
                        <SelectTrigger className="h-5 text-[10px] border-0 p-0 shadow-none focus:ring-0 w-auto gap-0.5 bg-transparent">
                          <StatusBadge status={apt.status} className="text-[10px] px-1.5 py-0" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                            <SelectItem key={key} value={key}>
                              <span className={`text-xs font-medium ${val.color}`}>{val.label}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
