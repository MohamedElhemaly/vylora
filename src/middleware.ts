import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    requestHeaders.set("x-vylora-locale", "en");
  } else {
    requestHeaders.set("x-vylora-locale", "ar");
  }
  requestHeaders.set("x-vylora-path", pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|brand/|api/files/).*)",
  ],
};
