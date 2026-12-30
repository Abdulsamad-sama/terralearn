import type { Metadata } from "next";
import Link from "next/link";
import { getPayload } from "payload";
import config from "@/payload.config";
import { getPreferenceFlags } from "@/lib/email/preferences";
import { verifyUnsubscribeToken } from "@/lib/email/unsubscribe";
import { UnsubscribePanel } from "@/components/unsubscribe-panel";

export const metadata: Metadata = {
  title: "Unsubscribe — TerraLearn",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[]; manage?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawToken = Array.isArray(params.token) ? params.token[0] : params.token;
  const rawManage = Array.isArray(params.manage) ? params.manage[0] : params.manage;
  const manageMode = rawManage === "1" || rawManage === "true";
  const claims = rawToken ? verifyUnsubscribeToken(rawToken) : null;

  const initialPreferences =
    claims && manageMode
      ? await getPreferenceFlags(await getPayload({ config }), claims.email)
      : undefined;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center px-6 py-16">
      <div className="w-full rounded-2xl border border-tl-ink/10 bg-white p-8 shadow-sm">
        {claims && rawToken ? (
          <UnsubscribePanel
            token={rawToken}
            email={claims.email}
            emailType={claims.type}
            manageMode={manageMode}
            initialPreferences={initialPreferences}
          />
        ) : (
          <div className="space-y-4">
            <h1 className="font-serif text-3xl font-bold text-tl-ink">Invalid unsubscribe link</h1>
            <p className="text-base text-tl-ink-2">
              This unsubscribe link is missing, invalid, or has been modified. Please use the link
              from the bottom of a recent TerraLearn email.
            </p>
            <Link
              href="/"
              className="inline-flex text-sm font-semibold text-tl-blue underline hover:text-tl-ink"
            >
              Back to TerraLearn
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
