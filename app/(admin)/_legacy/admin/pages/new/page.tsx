import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageForm } from "@/components/admin/page-form";

export default function NewPagePage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/pages" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Page</h1>
          <p className="text-gray-500 mt-1">Create a dynamic page for the public site.</p>
        </div>
      </div>
      
      <PageForm />
    </div>
  );
}
