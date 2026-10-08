"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, LayoutDashboard } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import Image from "next/image";
import { ADMIN_NAV, NavGroup } from "@/lib/config/admin-nav";
import type { UserRole } from "@prisma/client";

const GROUP_LABELS: Record<NavGroup, string> = {
  content: "Content",
  organization: "Organization",
  system: "System",
};

export function MobileNav({ role }: { role?: string | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const userRole = (role || "EDITOR") as UserRole;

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
          <nav className="p-4 space-y-1" aria-label="Mobile CMS Navigation">
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              aria-current={pathname === "/admin" ? "page" : undefined}
              className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${pathname === "/admin" ? "text-gray-900 bg-teal-50" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}
            >
              <LayoutDashboard className={`w-5 h-5 ${pathname === "/admin" ? "text-teal-600" : "text-gray-400"}`} />
              Dashboard
            </Link>
            
            {(["content", "organization", "system"] as const).map((group) => {
              const items = ADMIN_NAV.filter(
                (item) => item.group === group && item.roles.includes(userRole)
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
                      onClick={() => setOpen(false)}
                      aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                      className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${pathname.startsWith(item.href) ? "text-gray-900 bg-teal-50" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}
                    >
                      <item.icon className={`w-5 h-5 ${pathname.startsWith(item.href) ? "text-teal-600" : "text-gray-400"}`} aria-hidden="true" />
                      {item.label}
                    </Link>
                  ))}
                </div>
              );
            })}
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
