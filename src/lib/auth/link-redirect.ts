import { NextResponse } from "next/server";
import { publicEnv } from "@/config/env";
import { safeNextPath } from "@/lib/navigation/safe-next";
import { privateAuthResponse } from "./private-response";

function privateLinkResponse(response: NextResponse) {
  response.headers.set("Referrer-Policy", "no-referrer");
  return privateAuthResponse(response);
}

// Next otherwise runs GET on HEAD, consuming a single-use link during a probe.
export function authLinkHead() {
  return privateLinkResponse(new NextResponse(null, { status: 204 }));
}

// Never copy query parameters from a URL containing a one-time credential.
export function authLinkRedirect(path: string) {
  const destination = new URL(safeNextPath(path, "/login"), publicEnv.siteUrl);
  return privateLinkResponse(NextResponse.redirect(destination));
}
