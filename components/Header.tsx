import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Menu } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet"
import { Container } from "@/components/ui/Container"

const NavLinks = () => (
  <>
    <Link href="/explore" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">Explore</Link>
    <Link href="/courses" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">Courses</Link>
    <Link href="/about" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">About</Link>
    <Link href="/partners" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">Schools & Partners</Link>
    <Link href="/login" className="text-sm font-bold text-[#45615a] hover:text-green transition-colors">Sign in</Link>
    <Link href="/contact" className="bg-ink text-white px-4.5 py-3 rounded-full text-sm font-bold hover:bg-ink/90 transition-colors text-center mt-2 md:mt-0">
      Join the community
    </Link>
  </>
)

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur-md border-b border-line">
      <Container className="py-4 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center">
          <Image src="/logo-transparent.png" alt="TerraLearn" width={320} height={85} className="h-24 md:h-32 w-auto" priority />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-6 items-center">
          <NavLinks />
        </nav>

        {/* Mobile Navigation */}
        <div className="md:hidden">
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
  )
}