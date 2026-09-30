import Link from "next/link";
import Image from "next/image";
import { BookOpen, Users, Video, LayoutDashboard, FolderTree, GraduationCap, FileText, Mail, Activity, Settings, LayoutTemplate, HelpCircle } from "lucide-react";
import { UserMenu } from "@/components/UserMenu";
import { MobileNav } from "@/components/admin/mobile-nav";

export const dynamic = "force-dynamic";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex md:flex-col overflow-y-auto shrink-0">
        <div className="p-6 border-b border-gray-200">
          <Link href="/" className="flex items-center">
            <Image src="/logo-transparent.png" alt="TerraLearn" width={320} height={85} className="h-12 md:h-16 w-auto" priority />
          </Link>
          <div className="mt-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">CMS Administration</div>
        </div>
        <nav className="p-4 space-y-1">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-900 bg-teal-50 rounded-md"
          >
            <LayoutDashboard className="w-5 h-5 text-teal-600" />
            Dashboard
          </Link>
          
          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Content</p>
          </div>
          <Link href="/admin/content" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <BookOpen className="w-5 h-5 text-gray-400" />
            Content
          </Link>
          <Link href="/admin/videos" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <Video className="w-5 h-5 text-gray-400" />
            Videos
          </Link>
          <Link href="/admin/topics" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <FolderTree className="w-5 h-5 text-gray-400" />
            Topics
          </Link>
          <Link href="/admin/programs" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <GraduationCap className="w-5 h-5 text-gray-400" />
            Courses & Events
          </Link>
          <Link href="/admin/pages" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <LayoutTemplate className="w-5 h-5 text-gray-400" />
            Pages
          </Link>

          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Organization</p>
          </div>
          <Link href="/admin/team" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <Users className="w-5 h-5 text-gray-400" />
            Team
          </Link>
          <Link href="/admin/subscribers" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <Mail className="w-5 h-5 text-gray-400" />
            Subscribers
          </Link>
          <Link href="/admin/inquiries" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <FileText className="w-5 h-5 text-gray-400" />
            Inquiries
          </Link>
          
          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">System</p>
          </div>
          <Link href="/admin/users" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <Users className="w-5 h-5 text-gray-400" />
            Users
          </Link>
          <Link href="/admin/audit-logs" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <Activity className="w-5 h-5 text-gray-400" />
            Audit Logs
          </Link>
          <Link href="/admin/settings" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <Settings className="w-5 h-5 text-gray-400" />
            Settings
          </Link>
          <Link href="/admin/docs" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <HelpCircle className="w-5 h-5 text-gray-400" />
            CMS Guide
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10">
          <div className="md:hidden flex items-center gap-2">
            <MobileNav />
            <Link href="/" className="flex items-center">
              <Image src="/logo-transparent.png" alt="TerraLearn" width={320} height={85} className="h-8 w-auto" priority />
            </Link>
          </div>
          <div className="flex-1" />
          <UserMenu />
        </header>
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
