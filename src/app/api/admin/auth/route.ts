import { NextRequest, NextResponse } from "next/server";
import { adminSessionCookieName, createAdminSession, hasAdminSession, verifyAdminCredentials } from "@/app/lib/admin/auth";

export async function GET(request: NextRequest) {
  return NextResponse.json({ authenticated: hasAdminSession(request) });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.username !== "string" || typeof body.password !== "string" || !verifyAdminCredentials(body.username, body.password)) {
    return NextResponse.json({ success: false, message: "Tên đăng nhập hoặc mật khẩu không đúng." }, { status: 401 });
  }

  const session = createAdminSession();
  const response = NextResponse.json({ success: true });
  response.cookies.set(adminSessionCookieName, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: session.maxAge,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(adminSessionCookieName, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
