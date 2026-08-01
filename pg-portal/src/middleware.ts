import { NextResponse } from "next/server";

// Authentication is enforced by the dashboard layout and API route handlers.
// Keep this middleware Edge-safe; importing Prisma/Auth.js here causes runtime
// failures because the PostgreSQL driver is Node-only.
export default function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
