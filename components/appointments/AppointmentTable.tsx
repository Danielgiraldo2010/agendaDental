"use client"

import { Appointment, AppointmentStatus } from "@/lib/types"
import { STATUS_CONFIG, formatTime, formatDate } from "@/lib/constants"
import { StatusBadge } from "./StatusBadge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Pencil, Trash2 } from "lucide-react"

interface AppointmentTableProps {
  appointments: Appointment[]
  onEdit: (appointment: Appointment) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: AppointmentStatus) => void
}

export function AppointmentTable({
  appointments,
  onEdit,
  onDelete,
  onStatusChange,
}: AppointmentTableProps) {
  if (appointments.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400">
        <p className="text-lg font-medium">No hay citas en este período</p>
        <p className="text-sm mt-1">Crea una nueva cita con el botón de arriba</p>
      </div>
    )
  }

  return (
    <>
      {/* Tabla desktop */}
      <div className="hidden md:block rounded-lg border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="w-32 font-semibold text-slate-600">Fecha</TableHead>
              <TableHead className="w-24 font-semibold text-slate-600">Hora</TableHead>
              <TableHead className="font-semibold text-slate-600">Paciente</TableHead>
              <TableHead className="font-semibold text-slate-600">Documento</TableHead>
              <TableHead className="font-semibold text-slate-600">Procedimiento</TableHead>
              <TableHead className="font-semibold text-slate-600">Observaciones</TableHead>
              <TableHead className="w-40 font-semibold text-slate-600">Estado</TableHead>
              <TableHead className="w-24 font-semibold text-slate-600">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((apt) => (
              <TableRow key={apt.id} className="hover:bg-slate-50/50">
                <TableCell className="text-sm text-slate-500">
                  {formatDate(apt.appointment_date)}
                </TableCell>
                <TableCell className="font-mono text-sm font-medium text-slate-700">
                  {formatTime(apt.appointment_time)}
                </TableCell>
                <TableCell className="font-medium text-slate-800">{apt.patient_name}</TableCell>
                <TableCell className="text-slate-600 text-sm">{apt.document}</TableCell>
                <TableCell className="text-slate-600 text-sm">{apt.procedure}</TableCell>
                <TableCell className="text-slate-500 text-sm max-w-[200px] truncate">
                  {apt.observations || <span className="text-slate-300">—</span>}
                </TableCell>
                <TableCell>
                  <Select
                    value={apt.status}
                    onValueChange={(val) => onStatusChange(apt.id, val as AppointmentStatus)}
                  >
                    <SelectTrigger className="h-8 text-xs border-0 p-0 shadow-none focus:ring-0 w-auto gap-1">
                      <StatusBadge status={apt.status} />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                        <SelectItem key={key} value={key}>
                          <span className={`text-xs font-medium ${val.color}`}>{val.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                      onClick={() => onEdit(apt)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => onDelete(apt.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Cards mobile */}
      <div className="md:hidden space-y-3">
        {appointments.map((apt) => (
          <div key={apt.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-slate-800">{apt.patient_name}</p>
                <p className="text-xs text-slate-500">{apt.document}</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm font-bold text-blue-600">
                  {formatTime(apt.appointment_time)}
                </span>
                <p className="text-xs text-slate-400">{formatDate(apt.appointment_date)}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-1">{apt.procedure}</p>
            {apt.observations && (
              <p className="text-xs text-slate-400 mb-3">{apt.observations}</p>
            )}
            <div className="flex items-center justify-between mt-3">
              <Select
                value={apt.status}
                onValueChange={(val) => onStatusChange(apt.id, val as AppointmentStatus)}
              >
                <SelectTrigger className="h-7 text-xs border-0 p-0 shadow-none focus:ring-0 w-auto gap-1">
                  <StatusBadge status={apt.status} />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                    <SelectItem key={key} value={key}>
                      <span className={`text-xs font-medium ${val.color}`}>{val.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                  onClick={() => onEdit(apt)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50"
                  onClick={() => onDelete(apt.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
