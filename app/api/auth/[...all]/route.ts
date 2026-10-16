import { NextResponse } from "next/server";

/**
 * Better Auth's catch-all route has been removed.
 * Return 410 Gone so any stale clients know this endpoint is permanently gone.
 */
export async function GET() {
  return NextResponse.json({ error: "This endpoint has been removed." }, { status: 410 });
}

export async function POST() {
  return NextResponse.json({ error: "This endpoint has been removed." }, { status: 410 });
}
