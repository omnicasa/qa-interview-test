'use client'

import { Sidebar } from './sidebar'
import { LanguageSwitcher } from './language-switcher'
import { Building2 } from 'lucide-react'
import Link from 'next/link'

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b px-4 md:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Building2 className="h-5 w-5 text-primary" />
              <span>Omnicasa</span>
            </Link>
          </div>
          <div className="hidden md:block" />
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
