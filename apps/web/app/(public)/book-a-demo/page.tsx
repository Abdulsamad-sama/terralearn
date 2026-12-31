import type { Metadata } from "next";
import { sendEnquiry } from "@/actions/conversion";
import { EnquiryPage } from "@/components/pages/enquiry-form/enquiry-page";
import { getDemoPageContent } from "@/lib/repositories/enquiry-pages.repository";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

export const revalidate = 3600;

/** Book a Demo — design of Dec 2026. The words come from /admin → Book a Demo page; messages go to /admin → Inquiries. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getDemoPageContent();
  return {
    ...constructMetadata({ description: seo.metaDescription }),
    // Plain title: the site layout adds " | TerraLearn" itself.
    title: seo.metaTitle,
    alternates: { canonical: new URL("/book-a-demo", env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export default async function BookADemo() {
  return <EnquiryPage content={await getDemoPageContent()} submit={sendEnquiry.bind(null, "demo")} />;
}
