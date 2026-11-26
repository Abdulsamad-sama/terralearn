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
import { resolveSectionsPreviewData } from "@/lib/cms/preview-sections";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Page preview",
  robots: { index: false, follow: false, noarchive: true },
};

type Props = { params: Promise<{ slug: string }> };

function FramedMessage({ title, message }: { title: string; message: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-paper p-6 text-center">
      <div className="max-w-md rounded-xl border border-line bg-card p-6 shadow-sm">
        <h2 className="text-xl font-bold text-ink mb-2">{title}</h2>
        <p className="text-sm text-muted">{message}</p>
      </div>
    </div>
  );
}

export default async function PagePreview({ params }: Props) {
  const requestHeaders = await headers();
  const isFramed = requestHeaders.get("sec-fetch-dest") === "iframe" || requestHeaders.get("sec-fetch-dest") === "frame";

  const mode = await draftMode();
  if (!mode.isEnabled) {
    if (isFramed) {
      return <FramedMessage title="Draft mode is inactive" message="Preview mode is not active. Please re-open preview from the CMS admin." />;
    }
    redirect(adminPath());
  }

  const payload = await getPayload({ config });
  const auth = await payload.auth({ headers: requestHeaders });
  if (!auth.user) {
    if (isFramed) {
      return <FramedMessage title="Authentication required" message="Please sign in to the CMS to preview this page." />;
    }
    redirect(adminPath("/login"));
  }
  const user = await payload.findByID({ collection: "users", id: auth.user.id, depth: 0, overrideAccess: true }).catch(() => null);
  if (!user || user.status !== "active" || !user.roleAssignment) {
    if (isFramed) {
      return <FramedMessage title="Permission required" message="A permitted CMS user is required to preview this page." />;
    }
    redirect(adminPath("/login"));
  }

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

  const [initialSectionData, settings] = await Promise.all([
    resolveSectionsPreviewData(payload, page.sections),
    getSiteSettings().catch(() => null),
  ]);

  return (
    <>
      <div className={cn("sticky top-0 z-20 border-b border-line bg-soft px-4 py-3", isFramed && "hidden")}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <p className="text-sm font-semibold text-ink">Previewing unpublished changes</p>
          <Link href="/api/preview/exit" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Close preview</Link>
        </div>
      </div>
      <LivePagePreview
        initialData={{
          id: "id" in page ? page.id : undefined,
          ...("title" in page && typeof page.title === "string" ? { title: page.title } : { title: slug === "home" ? "Home" : "" }),
          sections: page.sections,
        }}
        initialSectionData={initialSectionData}
        colourScheme={settings?.colourScheme}
        serverURL={env.NEXT_PUBLIC_SERVER_URL}
      />
    </>
  );
}
