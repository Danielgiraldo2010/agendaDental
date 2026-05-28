export type AppointmentStatus =
  | "pendiente"
  | "confirmado"
  | "en_proceso"
  | "finalizado"
  | "cancelado"

export interface Appointment {
  id: string
  patient_name: string
  document: string
  procedure: string
  observations: string | null
  appointment_date: string
  appointment_time: string
  status: AppointmentStatus
  created_at: string
}

export interface AppointmentFormData {
  patient_name: string
  document: string
  procedure: string
  observations?: string
  appointment_date: string
  appointment_time: string
  status: AppointmentStatus
}

export interface User {
  id: number
  email: string
  name: string
}
