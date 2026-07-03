import { useEffect, useId, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { AlertTriangle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { useTranslation } from '@/shared/i18n/useTranslation'

interface BarcodeScannerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onScan: (code: string) => void
}

export function BarcodeScanner({ open, onOpenChange, onScan }: BarcodeScannerProps) {
  const { t } = useTranslation()
  const rawId = useId()
  const regionId = `scanner-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setError(false)

    // Wait for the Radix Dialog portal to mount the scanner region into the DOM
    // before html5-qrcode tries to attach (its constructor throws if the id is missing).
    const timer = window.setTimeout(() => {
      if (cancelled) return
      if (!document.getElementById(regionId)) {
        setError(true)
        return
      }

      let scanner: Html5Qrcode
      try {
        scanner = new Html5Qrcode(regionId, { verbose: false })
      } catch (err) {
        console.error('[scanner]', err)
        setError(true)
        return
      }
      scannerRef.current = scanner

      scanner
        .start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText) => {
            if (cancelled) return
            onScan(decodedText)
            onOpenChange(false)
          },
          () => {
            // per-frame decode failures are normal; ignore
          }
        )
        .catch((err) => {
          console.error('[scanner]', err)
          if (!cancelled) setError(true)
        })
    }, 150)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      const s = scannerRef.current
      if (s) {
        s.stop()
          .then(() => s.clear())
          .catch(() => {
            /* already stopped */
          })
        scannerRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, regionId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t('scanner.scanTitle')}</DialogTitle>
          <DialogDescription>{t('scanner.scanHint')}</DialogDescription>
        </DialogHeader>
        {error ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <p className="text-sm text-muted-foreground">{t('scanner.cameraError')}</p>
          </div>
        ) : (
          <div id={regionId} className="overflow-hidden rounded-md border border-border [&_video]:w-full" />
        )}
      </DialogContent>
    </Dialog>
  )
}
