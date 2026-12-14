import { NextResponse } from "next/server";
import { publicEnv } from "@/config/env";
import { safeNextPath } from "@/lib/navigation/safe-next";
import { privateAuthResponse } from "./private-response";

// Only redirect to the configured site. Do not copy the incoming URL, which
// can contain a one-time credential and provider error details.
export function authLinkRedirect(path: string) {
  const destination = new URL(safeNextPath(path, "/login"), publicEnv.siteUrl);
  const response = privateAuthResponse(NextResponse.redirect(destination));
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
