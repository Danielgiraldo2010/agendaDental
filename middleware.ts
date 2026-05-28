import { NextResponse, type NextRequest } from "next/server"
import { verifyToken } from "@/lib/auth/session"

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("dental_session")?.value
  const isAuthPage = request.nextUrl.pathname.startsWith("/login")
  const isApiAuth = request.nextUrl.pathname.startsWith("/api/auth")

  if (isApiAuth) return NextResponse.next()

  const session = token ? await verifyToken(token) : null

  if (!session && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
