import { Suspense, lazy, useState } from 'react'
import { ScanLine } from 'lucide-react'
import { Button, type ButtonProps } from '@/shared/components/ui/button'
import { useTranslation } from '@/shared/i18n/useTranslation'

// html5-qrcode is heavy; load it only when the user actually opens the scanner.
const BarcodeScanner = lazy(() =>
  import('@/shared/components/BarcodeScanner').then((m) => ({ default: m.BarcodeScanner }))
)

interface ScanButtonProps {
  onScan: (code: string) => void
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  label?: boolean
  className?: string
}

/** A button that opens the camera barcode/QR scanner and returns the decoded code. */
export function ScanButton({ onScan, variant = 'outline', size = 'icon', label = false, className }: ScanButtonProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={label ? 'sm' : size}
        className={className}
        onClick={() => {
          setMounted(true)
          setOpen(true)
        }}
        title={t('scanner.scanCode')}
      >
        <ScanLine className="h-4 w-4" />
        {label && t('scanner.scan')}
      </Button>
      {mounted && (
        <Suspense fallback={null}>
          <BarcodeScanner open={open} onOpenChange={setOpen} onScan={onScan} />
        </Suspense>
      )}
    </>
  )
}
