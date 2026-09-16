import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "Contact",
  description: "Get in touch with TerraLearn.",
});

export default function ContactPage() {
  return (
    <Container className="py-16">
      <h1 className="text-4xl font-bold mb-6">Contact Us</h1>
      <p className="text-muted">Contact form and details coming soon.</p>
    </Container>
  );
}
