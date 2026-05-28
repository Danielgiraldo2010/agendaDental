import { NextResponse } from "next/server"
import { getDb } from "@/lib/db"
import { signToken, setSessionCookie } from "@/lib/auth/session"
import bcrypt from "bcryptjs"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email y contraseña requeridos" }, { status: 400 })
    }

    const sql = getDb()
    const users = await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`

    if (users.length === 0) {
      return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 })
    }

    const user = users[0]
    const valid = await bcrypt.compare(password, user.password_hash)

    if (!valid) {
      return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 })
    }

    const token = await signToken({ userId: user.id, email: user.email })
    await setSessionCookie(token)

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
