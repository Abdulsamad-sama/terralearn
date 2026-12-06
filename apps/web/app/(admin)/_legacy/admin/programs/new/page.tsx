import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProgramForm } from "@/components/admin/program-form";
import { requireRole } from "@/lib/_legacy/auth-check";

export default async function NewProgramPage() {
  await requireRole("ADMIN", "EDITOR");

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/programs" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Program</h1>
          <p className="text-gray-500 mt-1">
            Create an event, campaign, announcement, or course listing.
          </p>
        </div>
      </div>

      <ProgramForm />
    </div>
  );
}
