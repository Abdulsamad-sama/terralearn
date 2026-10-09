"use client";

import React from "react";
import { User, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

export function AdminUserMenu() {
  const { data: session } = authClient.useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            aria-label="CMS user menu"
          >
            <User className="w-4 h-4 text-teal-600" />
            <span className="truncate max-w-32 font-semibold">
              {session?.user?.name || session?.user?.email || "CMS User"}
            </span>
          </button>
        }
      />
      <PopoverContent align="end" className="w-56 p-2 rounded-xl shadow-lg border border-gray-100 bg-white">
        {session?.user && (
          <div className="px-3 py-2 border-b border-gray-100 mb-1">
            <p className="text-sm font-semibold text-gray-900 truncate">{session.user.name}</p>
            <p className="text-xs text-gray-500 truncate">{session.user.email}</p>
          </div>
        )}
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 text-sm font-medium gap-2"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </PopoverContent>
    </Popover>
  );
}
