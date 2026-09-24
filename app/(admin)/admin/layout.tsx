import Link from "next/link";
import { BookOpen, Users, LogOut, Video } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:block">
        <div className="p-6 border-b border-gray-200">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-teal-800">
            <span className="bg-teal-600 text-white p-1 rounded">
              Terra
            </span>
            Admin
          </Link>
        </div>
        <nav className="p-4 space-y-1">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-900 bg-teal-50 rounded-md"
          >
            <BookOpen className="w-5 h-5 text-teal-600" />
            Dashboard
          </Link>
          <Link
            href="/admin/content"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md"
          >
            <BookOpen className="w-5 h-5 text-gray-400" />
            Content (CMS)
          </Link>
          <Link
            href="/admin/courses"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md"
          >
            <Video className="w-5 h-5 text-gray-400" />
            Courses (Coming Soon)
          </Link>
          <Link
            href="/admin/users"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md"
          >
            <Users className="w-5 h-5 text-gray-400" />
            Users & Waitlist
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6">
          <h1 className="text-lg font-semibold text-gray-900 md:hidden">Terra Admin</h1>
          <div className="flex-1" />
          <Link
            href="/api/auth/signout"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </Link>
        </header>
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
