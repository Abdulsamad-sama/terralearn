import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DEFAULT_BOOK_A_DEMO } from "@/components/pages/book-a-demo/book-a-demo-content";
import { EnquiryPage, type EnquiryPageContent } from "@/components/pages/enquiry-form/enquiry-page";
import { checkEnquiry, whatsAppUrl, type EnquiryValues } from "@/components/pages/enquiry-form/enquiry-form-content";
import { DEFAULT_PARTNER } from "@/components/pages/partner-with-us/partner-with-us-content";

const html = (content: EnquiryPageContent) =>
  renderToStaticMarkup(<EnquiryPage content={content} submit={async () => ({ ok: true })} />);
const values: EnquiryValues = {
  who: "A school", name: "Ada", email: "ada@example.com", organisation: "Test School", learners: "", interests: [], message: "",
};

describe("Book a Demo and Partner with Us", () => {
  it("are only a title, a line and the form, with nothing chosen for the visitor", () => {
    for (const content of [DEFAULT_BOOK_A_DEMO, DEFAULT_PARTNER]) {
      const page = html(content);
      expect(page.match(/<h1/g)).toHaveLength(1);
      expect(page).not.toMatch(/<h2|<img|checked=""/);
      expect(page).toMatch(/<h1[^>]*text-tl-hero/);
      expect(page).toContain("Others");
    }
  });

  it("lists 1–50 learners first", () => {
    expect(DEFAULT_BOOK_A_DEMO.form.learners[0]).toBe("1–50");
  });

  it("offers WhatsApp on both pages, and a question first on Partner with Us", () => {
    for (const page of [DEFAULT_BOOK_A_DEMO, DEFAULT_PARTNER]) expect(html(page)).toContain("https://wa.me/2347068123665?text=");
    expect(DEFAULT_PARTNER.form.interests[0]?.label).toBe("I have a question");
  });

  it("shows the WhatsApp button only once there is a number", () => {
    const whatsApp = { label: "Reach us on WhatsApp", number: "+100 000 000 00", message: "Hi there" };
    expect(html({ ...DEFAULT_BOOK_A_DEMO, whatsApp: { ...whatsApp, number: "" } })).not.toContain("wa.me");
    expect(html({ ...DEFAULT_BOOK_A_DEMO, whatsApp })).toContain("Reach us on WhatsApp");
    expect(whatsAppUrl(whatsApp)).toBe("https://wa.me/10000000000?text=Hi%20there");
  });

  it("lets someone with only a question leave out an organisation", () => {
    const { form } = DEFAULT_PARTNER;
    const visitor = { ...values, who: "", organisation: "", message: "When does it start?" };
    expect(Object.keys(checkEnquiry(form, visitor))).toEqual(["who", "organisation"]);
    expect(checkEnquiry(form, { ...visitor, interests: ["I have a question"] })).toEqual({});
    expect(checkEnquiry(form, { ...visitor, interests: ["Raising awareness"] })).toHaveProperty("organisation");
  });

  it("asks for the organisation only where there is one", () => {
    const { form } = DEFAULT_BOOK_A_DEMO;
    expect(checkEnquiry(form, values)).toEqual({});
    expect(checkEnquiry(form, { ...values, organisation: "" })).toHaveProperty("organisation");
    expect(checkEnquiry(form, { ...values, who: "A family", organisation: "" })).toEqual({});
    expect(checkEnquiry(form, { ...values, who: "Others", organisation: "" })).toEqual({});
    expect(checkEnquiry(DEFAULT_PARTNER.form, { ...values, who: "Others", organisation: "" })).toHaveProperty("organisation");
  });
});
