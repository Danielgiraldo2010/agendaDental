import { getDb } from "@/lib/db"
import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth/session"

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const dateFrom = searchParams.get("dateFrom")
  const dateTo = searchParams.get("dateTo")
  const date = searchParams.get("date") || new Date().toISOString().split("T")[0]

  const sql = getDb()

  let totals, byStatus

  if (dateFrom && dateTo) {
    ;[totals, byStatus] = await Promise.all([
      sql`SELECT COUNT(*) as total FROM appointments WHERE appointment_date >= ${dateFrom} AND appointment_date <= ${dateTo}`,
      sql`SELECT status, COUNT(*) as count FROM appointments WHERE appointment_date >= ${dateFrom} AND appointment_date <= ${dateTo} GROUP BY status`,
    ])
  } else {
    ;[totals, byStatus] = await Promise.all([
      sql`SELECT COUNT(*) as total FROM appointments WHERE appointment_date = ${date}`,
      sql`SELECT status, COUNT(*) as count FROM appointments WHERE appointment_date = ${date} GROUP BY status`,
    ])
  }

  const statusMap: Record<string, number> = {
    pendiente: 0,
    confirmado: 0,
    en_proceso: 0,
    finalizado: 0,
    cancelado: 0,
  }

  for (const row of byStatus) {
    statusMap[row.status] = Number(row.count)
  }

  return NextResponse.json({
    total: Number(totals[0].total),
    ...statusMap,
  })
}
