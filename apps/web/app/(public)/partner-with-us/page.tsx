import type { Metadata } from "next";
import { sendEnquiry } from "@/actions/conversion";
import { EnquiryPage } from "@/components/pages/enquiry-form/enquiry-page";
import { getPartnerPageContent } from "@/lib/repositories/enquiry-pages.repository";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

export const revalidate = 3600;

/** Partner with Us — design of Dec 2026. The words come from /admin → Partner with Us page; messages go to /admin → Inquiries. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPartnerPageContent();
  return {
    ...constructMetadata({ description: seo.metaDescription }),
    // Plain title: the site layout adds " | TerraLearn" itself.
    title: seo.metaTitle,
    alternates: { canonical: new URL("/partner-with-us", env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export default async function PartnerWithUs() {
  return <EnquiryPage content={await getPartnerPageContent()} submit={sendEnquiry.bind(null, "partner")} />;
}
