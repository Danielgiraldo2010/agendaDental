"use client"

import { useEffect, useState, useCallback } from "react"
import { Appointment, AppointmentFormData, AppointmentStatus } from "@/lib/types"
import { todayISO } from "@/lib/constants"
import { WeekView } from "@/components/appointments/WeekView"
import { AppointmentTable } from "@/components/appointments/AppointmentTable"
import { AppointmentForm } from "@/components/appointments/AppointmentForm"
import { StatsCard } from "@/components/appointments/StatsCard"
import { Navbar } from "@/components/layout/Navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "sonner"
import { Plus, Search, ChevronLeft, ChevronRight, Loader2, CalendarDays, List } from "lucide-react"

interface Stats {
  total: number
  pendiente: number
  confirmado: number
  en_proceso: number
  finalizado: number
  cancelado: number
}

const DAYS_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]

function toLocalISO(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function getWeekDays(referenceISO: string) {
  const [y, mo, da] = referenceISO.split("-").map(Number)
  const ref = new Date(y, mo - 1, da)
  const day = ref.getDay()
  const monday = new Date(y, mo - 1, da - ((day + 6) % 7))

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
    return {
      iso: toLocalISO(d),
      label: `${DAYS_ES[d.getDay()]} ${d.getDate()} ${MONTHS_ES[d.getMonth()]}`,
      short: DAYS_ES[d.getDay()],
      dayNum: String(d.getDate()),
    }
  })
}

function getWeekRange(referenceISO: string) {
  const days = getWeekDays(referenceISO)
  return { dateFrom: days[0].iso, dateTo: days[6].iso }
}

function weekLabel(days: ReturnType<typeof getWeekDays>) {
  const first = days[0]
  const last = days[6]
  const [fy, fm] = first.iso.split("-")
  const [, lm, ld] = last.iso.split("-")
  if (fm === lm) {
    return `${first.dayNum} – ${last.dayNum} ${MONTHS_ES[parseInt(lm) - 1]} ${fy}`
  }
  return `${first.dayNum} ${MONTHS_ES[parseInt(fm) - 1]} – ${last.dayNum} ${MONTHS_ES[parseInt(lm) - 1]} ${fy}`
}

export default function DashboardPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [weekRef, setWeekRef] = useState(todayISO())
  const [search, setSearch] = useState("")
  const [view, setView] = useState<"week" | "list">("week")
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null)
  const [newAppointmentDate, setNewAppointmentDate] = useState<string | undefined>()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const weekDays = getWeekDays(weekRef)
  const { dateFrom, dateTo } = getWeekRange(weekRef)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      let aptsUrl: string
      let statsUrl: string

      if (search) {
        aptsUrl = `/api/appointments?search=${encodeURIComponent(search)}`
        statsUrl = `/api/stats?dateFrom=${dateFrom}&dateTo=${dateTo}`
      } else {
        aptsUrl = `/api/appointments?dateFrom=${dateFrom}&dateTo=${dateTo}`
        statsUrl = `/api/stats?dateFrom=${dateFrom}&dateTo=${dateTo}`
      }

      const [aptsRes, statsRes] = await Promise.all([fetch(aptsUrl), fetch(statsUrl)])
      const [apts, st] = await Promise.all([aptsRes.json(), statsRes.json()])
      setAppointments(apts)
      setStats(st)
    } finally {
      setLoading(false)
    }
  }, [weekRef, search, dateFrom, dateTo])

  useEffect(() => {
    const timer = setTimeout(fetchData, 300)
    return () => clearTimeout(timer)
  }, [fetchData])

  function prevWeek() {
    const [y, m, d] = weekRef.split("-").map(Number)
    const date = new Date(y, m - 1, d - 7)
    setWeekRef(toLocalISO(date))
  }

  function nextWeek() {
    const [y, m, d] = weekRef.split("-").map(Number)
    const date = new Date(y, m - 1, d + 7)
    setWeekRef(toLocalISO(date))
  }

  function goToday() {
    setWeekRef(todayISO())
  }

  function openCreate(date?: string) {
    setEditingAppointment(null)
    setNewAppointmentDate(date)
    setDialogOpen(true)
  }

  function openEdit(appointment: Appointment) {
    setEditingAppointment(appointment)
    setNewAppointmentDate(undefined)
    setDialogOpen(true)
  }

  function openDelete(id: string) {
    setDeletingId(id)
    setDeleteDialogOpen(true)
  }

  async function handleSave(data: AppointmentFormData) {
    setSaving(true)
    try {
      if (editingAppointment) {
        const res = await fetch(`/api/appointments/${editingAppointment.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
        if (!res.ok) throw new Error()
        toast.success("Cita actualizada")
      } else {
        const res = await fetch("/api/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
        if (!res.ok) throw new Error()
        toast.success("Cita creada")
      }
      setDialogOpen(false)
      fetchData()
    } catch {
      toast.error("Error al guardar la cita")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deletingId) return
    try {
      await fetch(`/api/appointments/${deletingId}`, { method: "DELETE" })
      toast.success("Cita eliminada")
      setDeleteDialogOpen(false)
      setDeletingId(null)
      fetchData()
    } catch {
      toast.error("Error al eliminar la cita")
    }
  }

  async function handleStatusChange(id: string, status: AppointmentStatus) {
    const apt = appointments.find((a) => a.id === id)
    if (!apt) return
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...apt, status }),
    })
    if (!res.ok) {
      toast.error("Error al cambiar el estado")
      fetchData()
    }
  }

  const isCurrentWeek = getWeekDays(todayISO())[0].iso === weekDays[0].iso

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-5">

        {/* Stats de la semana */}
        {stats && (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            <StatsCard label="Total semana" value={stats.total} color="text-slate-700" bg="bg-white" border="border-slate-200" />
            <StatsCard label="Pendiente" value={stats.pendiente} color="text-yellow-700" bg="bg-yellow-50" border="border-yellow-200" />
            <StatsCard label="Confirmado" value={stats.confirmado} color="text-blue-700" bg="bg-blue-50" border="border-blue-200" />
            <StatsCard label="En proceso" value={stats.en_proceso} color="text-orange-700" bg="bg-orange-50" border="border-orange-200" />
            <StatsCard label="Finalizado" value={stats.finalizado} color="text-green-700" bg="bg-green-50" border="border-green-200" />
            <StatsCard label="Cancelado" value={stats.cancelado} color="text-red-700" bg="bg-red-50" border="border-red-200" />
          </div>
        )}

        {/* Barra de controles */}
        <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">

            {/* Navegación semana */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={prevWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="text-center min-w-[200px]">
                <p className="text-sm font-semibold text-slate-700">{weekLabel(weekDays)}</p>
                {isCurrentWeek && <p className="text-xs text-blue-500 font-medium">Semana actual</p>}
              </div>
              <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={nextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              {!isCurrentWeek && (
                <Button variant="ghost" size="sm" className="text-blue-600 text-xs" onClick={goToday}>
                  Hoy
                </Button>
              )}
            </div>

            {/* Búsqueda, vista y nueva cita */}
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-52">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Buscar paciente..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-9 text-sm"
                />
              </div>
              <div className="flex border border-slate-200 rounded-lg overflow-hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-9 w-9 rounded-none ${view === "week" ? "bg-blue-50 text-blue-600" : "text-slate-400"}`}
                  onClick={() => setView("week")}
                  title="Vista semanal"
                >
                  <CalendarDays className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-9 w-9 rounded-none ${view === "list" ? "bg-blue-50 text-blue-600" : "text-slate-400"}`}
                  onClick={() => setView("list")}
                  title="Vista lista"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
              <Button
                onClick={() => openCreate(todayISO())}
                className="h-9 bg-blue-600 hover:bg-blue-700 text-white gap-1.5 shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Nueva cita</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Contenido */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          </div>
        ) : view === "week" ? (
          <WeekView
            weekDays={weekDays}
            appointments={appointments}
            onEdit={openEdit}
            onDelete={openDelete}
            onStatusChange={handleStatusChange}
            onNewAppointment={(date) => openCreate(date)}
          />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-700">
                {search ? `Resultados para "${search}"` : `Semana del ${weekLabel(weekDays)}`}
              </h2>
              <span className="text-xs text-slate-400">
                {appointments.length} {appointments.length === 1 ? "cita" : "citas"}
              </span>
            </div>
            <AppointmentTable
              appointments={appointments}
              onEdit={openEdit}
              onDelete={openDelete}
              onStatusChange={handleStatusChange}
            />
          </div>
        )}
      </main>

      {/* Dialog crear/editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingAppointment ? "Editar cita" : "Nueva cita"}
            </DialogTitle>
          </DialogHeader>
          <AppointmentForm
            defaultDate={newAppointmentDate || todayISO()}
            appointment={editingAppointment}
            onSave={handleSave}
            onCancel={() => setDialogOpen(false)}
            saving={saving}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog eliminar */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>¿Eliminar cita?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-500">Esta acción no se puede deshacer.</p>
          <div className="flex gap-2 justify-end mt-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={handleDelete}>
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
