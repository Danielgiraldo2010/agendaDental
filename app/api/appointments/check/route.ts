import { getDb } from "@/lib/db"
import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth/session"

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const date = searchParams.get("date")
  const time = searchParams.get("time")
  const excludeId = searchParams.get("excludeId") // para edición

  if (!date || !time) {
    return NextResponse.json({ error: "Faltan parámetros" }, { status: 400 })
  }

  const sql = getDb()

  let rows
  if (excludeId) {
    rows = await sql`
      SELECT id, patient_name FROM appointments
      WHERE appointment_date = ${date}::date
        AND appointment_time = ${time}
        AND id != ${excludeId}
      LIMIT 1
    `
  } else {
    rows = await sql`
      SELECT id, patient_name FROM appointments
      WHERE appointment_date = ${date}::date
        AND appointment_time = ${time}
      LIMIT 1
    `
  }

  if (rows.length > 0) {
    return NextResponse.json({
      conflict: true,
      patient: rows[0].patient_name,
    })
  }

  return NextResponse.json({ conflict: false })
}
