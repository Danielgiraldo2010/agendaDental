import { getDb } from "@/lib/db"
import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth/session"

function toDateStr(val: unknown): string {
  if (!val) return ""
  if (val instanceof Date) {
    const y = val.getUTCFullYear()
    const m = String(val.getUTCMonth() + 1).padStart(2, "0")
    const d = String(val.getUTCDate()).padStart(2, "0")
    return `${y}-${m}-${d}`
  }
  const s = String(val)
  return s.length > 10 ? s.split("T")[0] : s
}

function normalizeRow(r: Record<string, unknown>) {
  return {
    ...r,
    appointment_date: toDateStr(r.appointment_date),
    appointment_time: String(r.appointment_time).slice(0, 5),
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const body = await request.json()
  const { patient_name, document, procedure, observations, appointment_date, appointment_time, status } = body

  const sql = getDb()
  const result = await sql`
    UPDATE appointments SET
      patient_name = ${patient_name},
      document = ${document},
      procedure = ${procedure},
      observations = ${observations || null},
      appointment_date = ${appointment_date}::date,
      appointment_time = ${appointment_time},
      status = ${status}
    WHERE id = ${params.id}
    RETURNING *
  `

  if (result.length === 0) {
    return NextResponse.json({ error: "Cita no encontrada" }, { status: 404 })
  }

  return NextResponse.json(normalizeRow(result[0] as Record<string, unknown>))
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const sql = getDb()
  await sql`DELETE FROM appointments WHERE id = ${params.id}`

  return NextResponse.json({ ok: true })
}
