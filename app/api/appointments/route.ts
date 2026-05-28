import { getDb } from "@/lib/db"
import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth/session"

function toDateStr(val: unknown): string {
  if (!val) return ""
  // Neon devuelve Date objects para columnas DATE
  if (val instanceof Date) {
    const y = val.getUTCFullYear()
    const m = String(val.getUTCMonth() + 1).padStart(2, "0")
    const d = String(val.getUTCDate()).padStart(2, "0")
    return `${y}-${m}-${d}`
  }
  const s = String(val)
  return s.length > 10 ? s.split("T")[0] : s
}

function normalizeRows(rows: Record<string, unknown>[]) {
  return rows.map((r) => ({
    ...r,
    appointment_date: toDateStr(r.appointment_date),
    appointment_time: String(r.appointment_time).slice(0, 5),
  }))
}

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const date = searchParams.get("date")
  const dateFrom = searchParams.get("dateFrom")
  const dateTo = searchParams.get("dateTo")
  const search = searchParams.get("search")

  const sql = getDb()
  let appointments

  if (search) {
    appointments = await sql`
      SELECT * FROM appointments
      WHERE LOWER(patient_name) LIKE ${"%" + search.toLowerCase() + "%"}
        OR document LIKE ${"%" + search + "%"}
      ORDER BY appointment_date ASC, appointment_time ASC
    `
  } else if (dateFrom && dateTo) {
    appointments = await sql`
      SELECT * FROM appointments
      WHERE appointment_date >= ${dateFrom}::date AND appointment_date <= ${dateTo}::date
      ORDER BY appointment_date ASC, appointment_time ASC
    `
  } else if (date) {
    appointments = await sql`
      SELECT * FROM appointments
      WHERE appointment_date = ${date}::date
      ORDER BY appointment_time ASC
    `
  } else {
    appointments = await sql`
      SELECT * FROM appointments
      ORDER BY appointment_date ASC, appointment_time ASC
      LIMIT 200
    `
  }

  return NextResponse.json(normalizeRows(appointments as Record<string, unknown>[]))
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const body = await request.json()
  const { patient_name, document, procedure, observations, appointment_date, appointment_time, status } = body

  if (!patient_name || !document || !procedure || !appointment_date || !appointment_time) {
    return NextResponse.json({ error: "Campos requeridos faltantes" }, { status: 400 })
  }

  const sql = getDb()
  const result = await sql`
    INSERT INTO appointments (patient_name, document, procedure, observations, appointment_date, appointment_time, status)
    VALUES (${patient_name}, ${document}, ${procedure}, ${observations || null}, ${appointment_date}::date, ${appointment_time}, ${status || "pendiente"})
    RETURNING *
  `

  return NextResponse.json(normalizeRows(result as Record<string, unknown>[])[0], { status: 201 })
}
