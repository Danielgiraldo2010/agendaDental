"use client"

import { useEffect, useState, useRef } from "react"
import { useForm } from "react-hook-form"
import { Appointment, AppointmentFormData, AppointmentStatus } from "@/lib/types"
import { STATUS_CONFIG, TIME_SLOTS } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2, ChevronDown, AlertTriangle, Clock } from "lucide-react"

const PROCEDURES = [
  "Limpieza dental (profilaxis)",
  "Extracción simple",
  "Extracción de muela del juicio",
  "Obturación (calza/empaste)",
  "Endodoncia (conducto)",
  "Corona dental",
  "Blanqueamiento dental",
  "Ortodoncia - consulta inicial",
  "Ortodoncia - ajuste de brackets",
  "Ortodoncia - colocación de brackets",
  "Ortodoncia - retención",
  "Implante dental",
  "Puente dental",
  "Prótesis removible",
  "Prótesis total",
  "Radiografía periapical",
  "Radiografía panorámica",
  "Sellante de fisuras",
  "Tratamiento de encías (periodoncia)",
  "Curetaje",
  "Fluorización",
  "Consulta general / revisión",
  "Control postoperatorio",
  "Urgencia dental",
]

interface AppointmentFormProps {
  appointment?: Appointment | null
  defaultDate?: string
  onSave: (data: AppointmentFormData) => void
  onCancel: () => void
  saving: boolean
}

export function AppointmentForm({
  appointment,
  defaultDate,
  onSave,
  onCancel,
  saving,
}: AppointmentFormProps) {
  const [showProcedures, setShowProcedures] = useState(false)
  const [conflict, setConflict] = useState<{ patient: string } | null>(null)
  const [checkingConflict, setCheckingConflict] = useState(false)
  const conflictTimer = useRef<NodeJS.Timeout>()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AppointmentFormData>({
    defaultValues: {
      patient_name: "",
      document: "",
      procedure: "",
      observations: "",
      appointment_date: defaultDate || "",
      appointment_time: "",
      status: "pendiente",
    },
  })

  useEffect(() => {
    if (appointment) {
      reset({
        patient_name: appointment.patient_name,
        document: appointment.document,
        procedure: appointment.procedure,
        observations: appointment.observations || "",
        appointment_date: appointment.appointment_date,
        appointment_time: appointment.appointment_time.slice(0, 5),
        status: appointment.status,
      })
    } else {
      reset({
        patient_name: "",
        document: "",
        procedure: "",
        observations: "",
        appointment_date: defaultDate || "",
        appointment_time: "",
        status: "pendiente",
      })
    }
    setConflict(null)
    setShowProcedures(false)
  }, [appointment, defaultDate, reset])

  const statusValue = watch("status")
  const procedureValue = watch("procedure")
  const dateValue = watch("appointment_date")
  const timeValue = watch("appointment_time")

  // Verificar conflicto cuando cambia fecha u hora
  useEffect(() => {
    if (!dateValue || !timeValue) {
      setConflict(null)
      return
    }
    clearTimeout(conflictTimer.current)
    setCheckingConflict(true)
    conflictTimer.current = setTimeout(async () => {
      const params = new URLSearchParams({ date: dateValue, time: timeValue })
      if (appointment?.id) params.set("excludeId", appointment.id)
      const res = await fetch(`/api/appointments/check?${params}`)
      const data = await res.json()
      setConflict(data.conflict ? { patient: data.patient } : null)
      setCheckingConflict(false)
    }, 400)
    return () => clearTimeout(conflictTimer.current)
  }, [dateValue, timeValue, appointment?.id])

  function selectProcedure(p: string) {
    setValue("procedure", p)
    setShowProcedures(false)
  }

  function handleTimeSelect(val: string) {
    setValue("appointment_time", val)
  }

  async function onSubmit(data: AppointmentFormData) {
    if (conflict) return // bloquear si hay conflicto
    onSave(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="patient_name">Nombre del paciente *</Label>
          <Input
            id="patient_name"
            placeholder="Nombre completo"
            {...register("patient_name", { required: true })}
            className={errors.patient_name ? "border-red-400" : ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="document">Documento *</Label>
          <Input
            id="document"
            placeholder="Cédula o ID"
            {...register("document", { required: true })}
            className={errors.document ? "border-red-400" : ""}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Fecha */}
        <div className="space-y-1.5">
          <Label htmlFor="appointment_date">Fecha *</Label>
          <Input
            id="appointment_date"
            type="date"
            {...register("appointment_date", { required: true })}
            className={errors.appointment_date ? "border-red-400" : ""}
          />
        </div>

        {/* Hora - selector de slots */}
        <div className="space-y-1.5">
          <Label>Hora *</Label>
          <Select
            value={timeValue}
            onValueChange={handleTimeSelect}
          >
            <SelectTrigger className={`h-10 ${errors.appointment_time || conflict ? "border-red-400" : ""}`}>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                <SelectValue placeholder="Selecciona una hora" />
              </div>
            </SelectTrigger>
            <SelectContent className="max-h-64">
              <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Mañana
              </div>
              {TIME_SLOTS.filter((s) => {
                const h = parseInt(s.value.split(":")[0])
                return h < 12
              }).map((slot) => (
                <SelectItem key={slot.value} value={slot.value}>
                  {slot.label}
                </SelectItem>
              ))}
              <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wide border-t mt-1 pt-2">
                Tarde
              </div>
              {TIME_SLOTS.filter((s) => {
                const h = parseInt(s.value.split(":")[0])
                return h >= 13
              }).map((slot) => (
                <SelectItem key={slot.value} value={slot.value}>
                  {slot.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Indicador de verificación */}
          {checkingConflict && (
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> Verificando disponibilidad...
            </p>
          )}
        </div>
      </div>

      {/* Alerta de conflicto */}
      {conflict && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
          <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">Horario no disponible</p>
            <p className="text-xs text-red-600 mt-0.5">
              Ya tienes una cita con <span className="font-semibold">{conflict.patient}</span> a esta hora. Selecciona otro horario.
            </p>
          </div>
        </div>
      )}

      {/* Procedimiento */}
      <div className="space-y-1.5">
        <Label htmlFor="procedure">Procedimiento *</Label>
        <div className="relative">
          <div className="flex gap-1">
            <Input
              id="procedure"
              placeholder="Escribe o selecciona un procedimiento..."
              {...register("procedure", { required: true })}
              className={`flex-1 ${errors.procedure ? "border-red-400" : ""}`}
              autoComplete="off"
              onFocus={() => setShowProcedures(true)}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0 h-10 w-10"
              onClick={() => setShowProcedures((v) => !v)}
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${showProcedures ? "rotate-180" : ""}`} />
            </Button>
          </div>
          {showProcedures && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowProcedures(false)} />
              <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                {PROCEDURES.filter((p) =>
                  procedureValue ? p.toLowerCase().includes(procedureValue.toLowerCase()) : true
                ).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="w-full text-left px-3 py-2 text-sm hover:bg-blue-50 hover:text-blue-700 transition-colors"
                    onClick={() => selectProcedure(p)}
                  >
                    {p}
                  </button>
                ))}
                {PROCEDURES.filter((p) =>
                  procedureValue ? p.toLowerCase().includes(procedureValue.toLowerCase()) : true
                ).length === 0 && (
                  <p className="px-3 py-2 text-sm text-slate-400">
                    Procedimiento personalizado — escribe y continúa
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="status">Estado</Label>
        <Select
          value={statusValue}
          onValueChange={(val) => setValue("status", val as AppointmentStatus)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(STATUS_CONFIG).map(([key, val]) => (
              <SelectItem key={key} value={key}>
                <span className={`font-medium ${val.color}`}>{val.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="observations">Observaciones</Label>
        <Textarea
          id="observations"
          placeholder="Notas adicionales (opcional)"
          rows={3}
          {...register("observations")}
        />
      </div>

      <div className="flex gap-2 justify-end pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
        <Button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
          disabled={saving || !!conflict || checkingConflict}
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Guardando...
            </>
          ) : appointment ? (
            "Guardar cambios"
          ) : (
            "Crear cita"
          )}
        </Button>
      </div>
    </form>
  )
}
