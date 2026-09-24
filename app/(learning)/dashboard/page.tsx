import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { betterFetch } from "@better-fetch/fetch";
import type { auth } from "@/lib/auth";
import Link from "next/link";
import { LogOut, BookOpen, Compass } from "lucide-react";

export default async function DashboardPage() {
  const headersList = await headers();
  const origin = headersList.get("origin") || "";
  const cookie = headersList.get("cookie") || "";

  const { data: session } = await betterFetch<typeof auth.$Infer.Session>(
    `${origin}/api/auth/get-session`,
    {
      headers: { cookie },
    }
  );

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xl font-bold text-teal-800">
            <span className="bg-teal-600 text-white p-1 rounded">Terra</span>
            Learn
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">
              {session.user.name}
            </span>
            <Link
              href="/api/auth/signout"
              className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </Link>
            {session.user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="text-sm bg-gray-900 text-white px-3 py-1.5 rounded hover:bg-gray-800"
              >
                Admin Panel
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Dashboard</h1>
        
        {/* Placeholder for Courses */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center max-w-2xl mx-auto mt-12">
          <div className="mx-auto w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mb-4">
            <BookOpen className="w-8 h-8 text-teal-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">
            Courses Coming Soon
          </h2>
          <p className="mt-2 text-gray-600">
            We are working hard to bring you the best environmental education content.
            Check back soon for our first courses.
          </p>
          <div className="mt-6">
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-500 transition-colors"
            >
              <Compass className="w-4 h-4" />
              Explore Stories in the meantime
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
