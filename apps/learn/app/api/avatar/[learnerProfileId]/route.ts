import { getAvatarPhoto, loadLmsActor } from "@terralearn/lms";
import { getSession } from "@/lib/session";

/**
 * A child's own photo or drawing. Only people allowed to see that child get
 * it (the child, approved parents, their teachers); everyone else gets 404.
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/avatar/[learnerProfileId]">) {
  const { learnerProfileId } = await params;
  const session = await getSession();
  const viewer = session?.user?.id ? await loadLmsActor(session.user.id) : null;
  const photo = viewer ? await getAvatarPhoto(viewer, learnerProfileId) : null;
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(photo.bytes), {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
