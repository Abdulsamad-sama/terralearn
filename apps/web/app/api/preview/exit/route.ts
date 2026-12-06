import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const mode = await draftMode();
  mode.disable();

  const isFramed = request.headers.get("sec-fetch-dest") === "iframe" || request.headers.get("sec-fetch-dest") === "frame";
  if (isFramed) {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview Closed</title><style>body{font-family:Arial,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f7f6ef;color:#18392d;text-align:center}.card{background:#fff;padding:28px 24px;border-radius:12px;border:1px solid #dce1d6;max-width:380px;box-shadow:0 1px 3px rgba(0,0,0,.05)}h2{margin:0 0 10px;font-size:18px}p{margin:0;font-size:14px;color:#586a5c;line-height:1.5}</style></head><body><div class="card"><h2>Preview Closed</h2><p>Draft mode has been disabled. You can close this preview panel in the CMS.</p></div></body></html>`;
    return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }

  return NextResponse.redirect(new URL("/", request.url));
}
