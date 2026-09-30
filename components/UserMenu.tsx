"use client"

import React from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { User } from 'lucide-react'
import { authClient } from "@/lib/auth-client"
import { SignOutButton } from "@/components/SignOutButton"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export const UserMenu = () => {
  const { data: session, isPending } = authClient.useSession()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  const search = searchParams.toString()
  const currentUrl = encodeURIComponent(`${pathname}${search ? `?${search}` : ''}`)

  return (
    <Popover>
      <PopoverTrigger className="flex items-center justify-center w-10 h-10 rounded-full bg-teal-50 text-teal-700 cursor-pointer hover:bg-teal-100 transition-colors border border-teal-100 outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2">
        <User className="w-5 h-5" />
      </PopoverTrigger>
      
      <PopoverContent align="end" className="w-56 p-2 rounded-xl shadow-xl border border-gray-100">
          {isPending ? (
             <div className="p-3 text-sm text-gray-500 text-center">Loading...</div>
          ) : session ? (
            <>
              <div className="px-3 py-2 border-b border-gray-100 mb-1">
                <p className="text-sm font-semibold text-gray-900 truncate">{session.user.name}</p>
                <p className="text-xs text-gray-500 truncate">{session.user.email}</p>
              </div>
              <Link href="/dashboard" className="block px-3 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors">
                Dashboard
              </Link>
              {/* @ts-expect-error role is defined in auth.ts but not inferred here */}
              {session.user.role === "ADMIN" && (
                <Link href="/admin" className="block px-3 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors">
                  Admin Panel
                </Link>
              )}
              <Link href="/settings" className="block px-3 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors">
                Settings
              </Link>
              <SignOutButton 
                showIcon={false}
                className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-1" 
              />
            </>
          ) : (
            <div className="p-1 space-y-1">
              <Link href={`/login?callbackUrl=${currentUrl}`} className="block px-3 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors">
                Sign in
              </Link>
              <Link href={`/signup?callbackUrl=${currentUrl}`} className="block px-3 py-2 text-sm font-medium text-teal-700 hover:bg-teal-50 rounded-lg transition-colors">
                Create Account
              </Link>
            </div>
          )}
      </PopoverContent>
    </Popover>
  )
}
