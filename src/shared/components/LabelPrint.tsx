import { useEffect, useState } from 'react'
import { Printer, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { useTranslation } from '@/shared/i18n/useTranslation'

interface LabelPrintProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  code: string
  title: string
  subtitle?: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function LabelPrint({ open, onOpenChange, code, title, subtitle }: LabelPrintProps) {
  const { t } = useTranslation()
  const [qrDataUrl, setQrDataUrl] = useState('')

  useEffect(() => {
    if (!open || !code) return
    let active = true
    setQrDataUrl('')
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(code, { width: 240, margin: 1, errorCorrectionLevel: 'M' })
      )
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch((err) => console.error('[label] QR generation failed', err))
    return () => {
      active = false
    }
  }, [open, code])

  function handlePrint() {
    if (!qrDataUrl) return

    // Print via a hidden iframe (not window.open) so popup blockers can't stop it.
    const iframe = document.createElement('iframe')
    iframe.setAttribute('aria-hidden', 'true')
    iframe.style.position = 'fixed'
    iframe.style.right = '0'
    iframe.style.bottom = '0'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = '0'
    document.body.appendChild(iframe)

    const doc = iframe.contentWindow?.document
    if (!doc) {
      document.body.removeChild(iframe)
      return
    }

    doc.open()
    doc.write(`<!doctype html>
<html>
<head>
  <title>${escapeHtml(code)}</title>
  <style>
    @page { margin: 8mm; }
    body { font-family: Inter, 'Segoe UI', sans-serif; text-align: center; margin: 0; padding: 16px; }
    .label { display: inline-block; border: 1px solid #111; border-radius: 10px; padding: 14px 18px; }
    .brand { font-size: 10px; letter-spacing: 3px; color: #185FA5; font-weight: 700; margin-bottom: 6px; }
    img { width: 190px; height: 190px; display: block; margin: 0 auto; }
    .code { font-family: 'Courier New', monospace; font-weight: 700; font-size: 15px; margin-top: 8px; }
    .name { font-size: 13px; margin-top: 2px; }
    .sub { font-size: 11px; color: #555; margin-top: 2px; }
  </style>
</head>
<body>
  <div class="label">
    <div class="brand">KAMS</div>
    <img src="${qrDataUrl}" alt="${escapeHtml(code)}" />
    <div class="code">${escapeHtml(code)}</div>
    <div class="name">${escapeHtml(title)}</div>
    ${subtitle ? `<div class="sub">${escapeHtml(subtitle)}</div>` : ''}
  </div>
</body>
</html>`)
    doc.close()

    const win = iframe.contentWindow
    if (!win) {
      document.body.removeChild(iframe)
      return
    }

    const doPrint = () => {
      win.focus()
      win.print()
      window.setTimeout(() => {
        if (iframe.parentNode) document.body.removeChild(iframe)
      }, 1000)
    }

    const img = doc.querySelector('img')
    if (img && !img.complete) {
      img.onload = doPrint
      img.onerror = doPrint
    } else {
      // data-URL image is usually ready immediately
      window.setTimeout(doPrint, 50)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>{t('scanner.labelTitle')}</DialogTitle>
          <DialogDescription>{t('scanner.labelHint')}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-2 rounded-md border border-border bg-white p-4">
          <span className="text-[10px] font-bold tracking-[3px] text-primary">KAMS</span>
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={code} className="h-40 w-40" />
          ) : (
            <div className="flex h-40 w-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}
          <p className="font-mono text-sm font-bold text-foreground">{code}</p>
          <p className="text-sm text-foreground">{title}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>

        <DialogFooter>
          <Button onClick={handlePrint} disabled={!qrDataUrl} className="w-full">
            <Printer className="h-4 w-4" />
            {t('scanner.print')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
