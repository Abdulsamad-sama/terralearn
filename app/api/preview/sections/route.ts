import { headers } from "next/headers";
import { getPayload } from "payload";
import config from "@/payload.config";
import {
  resolveSectionsPreviewData,
  type PreviewSection,
} from "@/lib/cms/preview-sections";

export async function POST(req: Request): Promise<Response> {
  try {
    const requestHeaders = await headers();
    const payload = await getPayload({ config });
    const auth = await payload.auth({ headers: requestHeaders });
    if (!auth.user) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }

    const user = await payload
      .findByID({
        collection: "users",
        id: auth.user.id,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null);

    if (!user || user.status !== "active" || !user.roleAssignment) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await req.json().catch(() => null)) as
      | { sections?: PreviewSection[] }
      | null;

    if (!body || !Array.isArray(body.sections)) {
      return Response.json({ error: "sections array is required" }, { status: 400 });
    }

    const data = await resolveSectionsPreviewData(payload, body.sections.slice(0, 40));
    return Response.json(data);
  } catch (error) {
    console.error("[api/preview/sections] error:", error);
    return Response.json({ error: "Could not load preview section data" }, { status: 500 });
  }
}

