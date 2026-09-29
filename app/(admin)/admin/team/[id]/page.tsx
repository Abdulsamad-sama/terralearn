import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TeamForm } from "@/components/admin/team-form";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function EditTeamMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const teamMember = await prisma.teamMember.findUnique({
    where: { id: resolvedParams.id },
  });

  if (!teamMember) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/team" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Team Member</h1>
          <p className="text-gray-500 mt-1">Update profile details.</p>
        </div>
      </div>
      
      <TeamForm initialData={teamMember} memberId={teamMember.id} />
    </div>
  );
}
