import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "Schools & Partners",
  description: "Collaborate with TerraLearn as a school or partner organization.",
});

export default function PartnersPage() {
  return (
    <Container className="py-16">
      <h1 className="text-4xl font-bold mb-6">Schools & Partners</h1>
      <p className="text-muted">Information on collaboration and inquiries coming soon.</p>
    </Container>
  );
}
