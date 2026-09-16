import React from 'react'
import Link from 'next/link'

export default function Header() {
  return (
    <header className="sticky top-0 z-10 bg-paper/95 backdrop-blur-md border-b border-line">
      <div className="w-[min(1160px,calc(100%-36px))] mx-auto h-19 flex items-center justify-between gap-6">
        <Link href="/" className="text-2xl font-black tracking-tighter">
          Terra<span className="text-green">Learn</span>
        </Link>
        <nav className="hidden md:flex gap-6 items-center">
          <Link href="#explore" className="text-sm font-bold text-[#45615a]">Explore</Link>
          <Link href="#courses" className="text-sm font-bold text-[#45615a]">Courses</Link>
          <Link href="#about" className="text-sm font-bold text-[#45615a]">About</Link>
          <Link href="#partners" className="text-sm font-bold text-[#45615a]">Schools & Partners</Link>
          <Link href="#community" className="bg-ink text-white px-4.5 py-3 rounded-full text-sm font-bold">
            Join the community
          </Link>
        </nav>
      </div>
    </header>
  )
}