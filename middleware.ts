import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const existingOwnerId = request.cookies.get("dynamic_form_owner")?.value;

  const response = NextResponse.next();

  if (!existingOwnerId) {
    const ownerId = crypto.randomUUID();

    response.cookies.set("dynamic_form_owner", ownerId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
