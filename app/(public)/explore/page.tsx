import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "Explore",
  description: "Explore environmental and developmental stories on TerraLearn.",
});

export default function ExplorePage() {
  return (
    <Container className="py-16">
      <h1 className="text-4xl font-bold mb-6">Explore</h1>
      <p className="text-muted">Content discovery and library coming soon.</p>
    </Container>
  );
}
