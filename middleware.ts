import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  let ownerId = request.cookies.get("dynamic_form_owner")?.value;
  if (!ownerId) {
    ownerId = crypto.randomUUID();
    request.cookies.set("dynamic_form_owner", ownerId);
  }

  const response = NextResponse.next({ request });
  if (!request.cookies.get("dynamic_form_owner")?.value) {
    response.cookies.set("dynamic_form_owner", ownerId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
