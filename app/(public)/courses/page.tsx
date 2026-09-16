import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "Courses",
  description: "Join the waitlist for TerraLearn environmental education courses.",
});

export default function CoursesPage() {
  return (
    <Container className="py-16">
      <h1 className="text-4xl font-bold mb-6">Courses</h1>
      <p className="text-muted">Courses are coming soon. Join our waitlist.</p>
    </Container>
  );
}
