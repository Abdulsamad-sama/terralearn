import type { Metadata } from "next";
import Link from "next/link";
import { draftMode, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { LivePagePreview } from "@/components/blocks/live-page-preview";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import config from "@/payload.config";
import { getPayload } from "payload";
import { env } from "@/lib/env";
import { adminPath } from "@/lib/cms/routes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Page preview",
  robots: { index: false, follow: false, noarchive: true },
};

type Props = { params: Promise<{ slug: string }> };

export default async function PagePreview({ params }: Props) {
  const mode = await draftMode();
  if (!mode.isEnabled) redirect(adminPath());

  const requestHeaders = await headers();
  const payload = await getPayload({ config });
  const auth = await payload.auth({ headers: requestHeaders });
  if (!auth.user) redirect(adminPath("/login"));
  const user = await payload.findByID({ collection: "users", id: auth.user.id, depth: 0, overrideAccess: true }).catch(() => null);
  if (!user || user.status !== "active" || !user.roleAssignment) redirect(adminPath("/login"));

  const { slug } = await params;
  const page = slug === "home"
    ? await payload.findGlobal({ slug: "home", depth: 3, draft: true, overrideAccess: true })
    : (await payload.find({
        collection: "pages",
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 3,
        draft: true,
        overrideAccess: true,
      })).docs[0];
  if (!page) notFound();

  return (
    <>
      <div className="sticky top-0 z-20 border-b border-line bg-soft px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <p className="text-sm font-semibold text-ink">Previewing unpublished changes</p>
          <Link href="/api/preview/exit" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Close preview</Link>
        </div>
      </div>
      <LivePagePreview initialData={{ ...( "title" in page && typeof page.title === "string" ? { title: page.title } : {}), sections: page.sections }} serverURL={env.NEXT_PUBLIC_SERVER_URL} />
    </>
  );
}
