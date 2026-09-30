"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, BookOpen, Users, Video, LayoutDashboard, FolderTree, GraduationCap, FileText, Mail, Activity, Settings, LayoutTemplate, HelpCircle } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import Image from "next/image";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close sheet on navigation
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="md:hidden p-2 -ml-2 text-gray-600 hover:text-gray-900 bg-transparent outline-none">
        <Menu className="w-6 h-6" />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0 flex flex-col border-r border-gray-200">
        <SheetHeader className="p-6 border-b border-gray-200 text-left">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <Link href="/" className="flex items-center" onClick={() => setOpen(false)}>
            <Image src="/logo-transparent.png" alt="TerraLearn" width={320} height={85} className="h-12 w-auto" priority />
          </Link>
          <div className="mt-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">CMS Administration</div>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">
          <nav className="p-4 space-y-1">
            <Link
              href="/admin"
              className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${pathname === "/admin" ? "text-gray-900 bg-teal-50" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}
            >
              <LayoutDashboard className={`w-5 h-5 ${pathname === "/admin" ? "text-teal-600" : "text-gray-400"}`} />
              Dashboard
            </Link>
            
            <div className="pt-4 pb-2">
              <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Content</p>
            </div>
            {[
              { name: "Content", href: "/admin/content", icon: BookOpen },
              { name: "Videos", href: "/admin/videos", icon: Video },
              { name: "Topics", href: "/admin/topics", icon: FolderTree },
              { name: "Courses & Events", href: "/admin/programs", icon: GraduationCap },
              { name: "Pages", href: "/admin/pages", icon: LayoutTemplate },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${pathname.startsWith(item.href) ? "text-gray-900 bg-teal-50" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}
              >
                <item.icon className={`w-5 h-5 ${pathname.startsWith(item.href) ? "text-teal-600" : "text-gray-400"}`} />
                {item.name}
              </Link>
            ))}

            <div className="pt-4 pb-2">
              <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Organization</p>
            </div>
            {[
              { name: "Team", href: "/admin/team", icon: Users },
              { name: "Subscribers", href: "/admin/subscribers", icon: Mail },
              { name: "Inquiries", href: "/admin/inquiries", icon: FileText },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${pathname.startsWith(item.href) ? "text-gray-900 bg-teal-50" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}
              >
                <item.icon className={`w-5 h-5 ${pathname.startsWith(item.href) ? "text-teal-600" : "text-gray-400"}`} />
                {item.name}
              </Link>
            ))}
            
            <div className="pt-4 pb-2">
              <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">System</p>
            </div>
            {[
              { name: "Users", href: "/admin/users", icon: Users },
              { name: "Audit Logs", href: "/admin/audit-logs", icon: Activity },
              { name: "Settings", href: "/admin/settings", icon: Settings },
              { name: "CMS Guide", href: "/admin/docs", icon: HelpCircle },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${pathname.startsWith(item.href) ? "text-gray-900 bg-teal-50" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}
              >
                <item.icon className={`w-5 h-5 ${pathname.startsWith(item.href) ? "text-teal-600" : "text-gray-400"}`} />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
