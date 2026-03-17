'use client'

import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

type DeletePropertyDialogProps = {
  open: boolean
  propertyTitle: string
  propertyId: number
  onConfirm: (id: number) => void
  onCancel: () => void
}

/**
 * BUG #6: Deletes wrong item — uses stale ref from last render.
 * BUG #17: No focus trap — custom div overlay instead of Radix AlertDialog.
 * BUG #12: Toast appears behind this modal (z-index issue).
 */
export function DeletePropertyDialog({
  open,
  propertyTitle,
  propertyId,
  onConfirm,
  onCancel,
}: DeletePropertyDialogProps) {
  const { t } = useTranslation()

  // BUG #6: The ref captures propertyId during render, but since the dialog
  // is always mounted, it can hold a stale value if the parent re-renders
  // before the user clicks confirm
  const idRef = useRef(propertyId)

  // This effect updates the ref, but it runs AFTER render,
  // so there's a window where the ref is stale
  useEffect(() => {
    if (open) {
      // Simulate a slight delay that causes the ref to be set after
      // the dialog is already visible
      const timer = setTimeout(() => {
        idRef.current = propertyId
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [open, propertyId])

  if (!open) return null

  return (
    <>
      {/* BUG #17: Custom overlay without focus trap */}
      <div className="fixed inset-0 bg-black/50 z-[9999]" onClick={onCancel} />
      <div
        role="dialog"
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[9999] w-full max-w-md rounded-lg bg-background p-6 shadow-lg"
      >
        <h2 className="text-lg font-semibold">{t('property.delete.title')}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('property.delete.message', { title: propertyTitle })}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel}>
            {t('property.delete.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              // BUG #6: Uses the ref which might be stale
              onConfirm(idRef.current)
            }}
          >
            {t('property.delete.confirm')}
          </Button>
        </div>
      </div>
    </>
  )
}
