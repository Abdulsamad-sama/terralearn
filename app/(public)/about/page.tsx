import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "About",
  description: "Learn more about TerraLearn's mission and team.",
});

export default function AboutPage() {
  return (
    <Container className="py-16">
      <h1 className="text-4xl font-bold mb-6">About Us</h1>
      <p className="text-muted">Our mission and story coming soon.</p>
    </Container>
  );
}
