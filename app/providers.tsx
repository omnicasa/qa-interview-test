'use client'

import { ThemeProvider } from '@/components/layout/theme-provider'
import { I18nProvider } from '@/lib/i18n'
import { Toaster } from 'sonner'
import { AppLayout } from '@/components/layout/app-layout'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <AppLayout>{children}</AppLayout>
        {/* BUG #12: Toaster z-index is lower than our custom delete dialog (z-[9999]) */}
        <Toaster position="top-right" />
      </ThemeProvider>
    </I18nProvider>
  )
}
