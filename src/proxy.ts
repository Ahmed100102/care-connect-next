import { NextRequest, NextResponse } from "next/server";

const PROTECTED = ["/customer", "/nurse", "/admin"];
const PUBLIC = ["/", "/login", "/register", "/forgot-password", "/marketplace", "/nurses"];
const ROLE_ROUTES: Record<string, string> = {
  customer: "/customer",
  nurse: "/nurse",
  admin: "/admin",
};

function decodeJwtPayload(token: string): { role?: string; exp?: number } | null {
  try {
    const payload = token.split(".")[1];
    const decoded = Buffer.from(payload, "base64url").toString("utf-8");
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Always allow public routes
  const isPublic = PUBLIC.some((p) => pathname === p || pathname.startsWith(p + "/") || pathname.startsWith(p + "?"));
  if (isPublic) return NextResponse.next();

  const isProtected = PROTECTED.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  const token = request.cookies.get("cc_token")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const payload = decodeJwtPayload(token);
  if (!payload) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Check expiry
  if (payload.exp && payload.exp * 1000 < Date.now()) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Check role matches route
  const role = payload.role as string;
  const prefix = ROLE_ROUTES[role];
  if (prefix && !pathname.startsWith(prefix)) {
    return NextResponse.redirect(new URL(`${prefix}/dashboard`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/).*)",
  ],
};
