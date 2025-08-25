// middleware.ts
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;

  // If no token, redirect to login
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // ⚠️ Don't verify JWT here (Edge runtime limitation)
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard"], // Add more protected routes if needed
};
