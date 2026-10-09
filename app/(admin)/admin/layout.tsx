import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import { AdminUserMenu } from "@/components/admin/admin-user-menu";
import { MobileNav } from "@/components/admin/mobile-nav";
import { ADMIN_NAV, NavGroup } from "@/lib/config/admin-nav";
import { getSession } from "@/lib/auth-check";
import type { Metadata } from "next";
import type { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TerraLearn CMS",
  robots: {
    index: false,
    follow: false,
  },
};

const GROUP_LABELS: Record<NavGroup, string> = {
  content: "Content",
  organization: "Organization",
  system: "System",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user?.role || (session.user.role !== "ADMIN" && session.user.role !== "EDITOR")) {
    redirect("/login");
  }
  const role = session.user.role as UserRole;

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
        <nav className="p-4 space-y-1" aria-label="CMS Navigation">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-900 bg-teal-50 rounded-md hover:bg-teal-100 transition-colors"
          >
            <LayoutDashboard className="w-5 h-5 text-teal-600" aria-hidden="true" />
            Dashboard
          </Link>
          
          {(["content", "organization", "system"] as const).map((group) => {
            const items = ADMIN_NAV.filter(
              (item) => item.group === group && item.roles.includes(role)
            );
            if (items.length === 0) return null;
            return (
              <div key={group} className="space-y-1">
                <div className="pt-4 pb-2">
                  <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{GROUP_LABELS[group]}</p>
                </div>
                {items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    <item.icon className="w-5 h-5 text-gray-400" aria-hidden="true" />
                    {item.label}
                  </Link>
                ))}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10">
          <div className="md:hidden flex items-center gap-2">
            <MobileNav role={role} />
            <Link href="/" className="flex items-center">
              <Image src="/logo-transparent.png" alt="TerraLearn" width={320} height={85} className="h-8 w-auto" priority />
            </Link>
          </div>
          <div className="flex-1" />
          <AdminUserMenu />
        </header>
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
