import React from 'react'

export default function Footer() {
  return (
    <footer className="py-10.5 border-t border-line text-muted">
      <div className="w-[min(1160px,calc(100%-36px))] mx-auto flex justify-between gap-7.5 flex-wrap">
        <div>
          <strong className="text-ink font-bold block">TerraLearn</strong>
          <p className="mt-1">Environmental and developmental education through storytelling.</p>
        </div>
        <div className="flex gap-3.5">
          <a href="https://www.facebook.com/Terralearnhub/" target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors">Facebook</a>
          <a href="https://www.instagram.com/terralearnhub/" target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors">Instagram</a>
          <a href="https://www.tiktok.com/@terralearn__" target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors">TikTok</a>
          <a href="https://www.youtube.com/@terralearn__" target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors">YouTube</a>
          <a href="https://www.linkedin.com/company/terra-learn/" target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors">LinkedIn</a>
        </div>
      </div>
    </footer>
  )
}