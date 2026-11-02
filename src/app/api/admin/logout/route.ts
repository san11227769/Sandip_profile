import { NextResponse } from "next/server";
import { clearAdminSession, getAdminSession, isSameOriginRequest } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request origin was not accepted." }, { status: 403 });
  }
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  await clearAdminSession();
  return NextResponse.json({ authenticated: false });
}
