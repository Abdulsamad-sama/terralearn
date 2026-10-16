import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProgramForm } from "@/components/admin/program-form";
import { getProgramById } from "@/lib/repositories/program.repository";
import { requireRole } from "@/lib/_legacy/auth-check";
import { notFound } from "next/navigation";

export default async function EditProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "EDITOR");
  const { id } = await params;
  const program = await getProgramById(id);

  if (!program) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/programs" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Program</h1>
          <p className="text-gray-500 mt-1">
            Update <span className="font-medium">{program.title}</span>.
          </p>
        </div>
      </div>

      <ProgramForm initialData={program} programId={program.id} />
    </div>
  );
}
