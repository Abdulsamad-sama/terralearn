import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TeamForm } from "@/components/admin/team-form";

export default function NewTeamMemberPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/team" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Team Member</h1>
          <p className="text-gray-500 mt-1">Create a new profile for the team page.</p>
        </div>
      </div>
      
      <TeamForm />
    </div>
  );
}
