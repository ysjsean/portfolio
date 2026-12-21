import { NextResponse } from "next/server";
import { localEnabled } from "@/lib/local";

// Reject these requests before streaming can commit a successful response.
export function proxy() {
  if (localEnabled) return NextResponse.next();
  return new NextResponse("Not found", {
    status: 404,
    headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
  });
}

export const config = {
  matcher: ["/admin/:path*", "/api/local/:path*", "/api/media/:path*"],
};
