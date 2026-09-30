"use client"

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Menu, User } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet"
import { Container } from "@/components/ui/Container"
import { authClient } from "@/lib/auth-client"
import { SignOutButton } from "@/components/SignOutButton"

const NavLinks = () => (
  <>
    <Link href="/explore" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">Explore</Link>
    <Link href="/courses" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">Courses</Link>
    <Link href="/about" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">About</Link>
    <Link href="/partners" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">Schools & Partners</Link>
    <Link href="/contact" className="bg-ink text-white px-4.5 py-3 rounded-full text-sm font-bold hover:bg-ink/90 transition-colors text-center mt-2 md:mt-0 md:hidden">
      Join the community
    </Link>
  </>
)

import { UserMenu } from "@/components/UserMenu"
import { AlertCircle } from "lucide-react"

export default function Header({ settings = { siteName: "TerraLearn", logoUrl: null } }: { settings?: { siteName: string; logoUrl: string | null } }) {
  const { data: session } = authClient.useSession()

  return (
    <>
      {session?.user && !session.user.emailVerified && (
        <div className="bg-amber-500 text-amber-950 px-4 py-2 text-sm text-center font-medium flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>Your email is not verified.</span>
          <Link href={`/verify-email?email=${encodeURIComponent(session.user.email)}&callbackUrl=/dashboard`} className="underline hover:text-amber-900 ml-1">
            Verify now
          </Link>
        </div>
      )}
      <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur-md border-b border-line">
        <Container className="py-2 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center">
            {settings.logoUrl ? (
              <Image src={settings.logoUrl} alt={settings.siteName} width={320} height={85} className="h-10 md:h-12 w-auto object-contain" priority crossOrigin="anonymous" />
            ) : (
              <Image src="/logo-transparent.png" alt={settings.siteName} width={320} height={85} className="h-10 md:h-12 w-auto" priority />
            )}
          </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-6 items-center flex-1 justify-end">
          <NavLinks />
          <Link href="/contact" className="bg-ink text-white px-4.5 py-3 rounded-full text-sm font-bold hover:bg-ink/90 transition-colors text-center ml-2">
            Join the community
          </Link>
          <UserMenu />
        </nav>

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center gap-4">
          <UserMenu />
          <Sheet>
            <SheetTrigger render={<button className="p-2 -mr-2 text-ink hover:text-green transition-colors" aria-label="Open menu" />}>
              <Menu size={24} />
            </SheetTrigger>
            <SheetContent side="right" className="bg-paper border-l-line w-75 sm:w-100 p-10">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <nav className="flex flex-col gap-6 mt-8">
                <NavLinks />
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
    </>
  )
}