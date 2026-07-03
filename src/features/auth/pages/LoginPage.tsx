import { LoginForm } from '@/features/auth/components/LoginForm'
import { AuthLayout } from '@/shared/layouts/AuthLayout'
import { LanguageToggle } from '@/shared/components/LanguageToggle'
import { ThemeToggle } from '@/shared/components/ThemeToggle'
import { APP_NAME } from '@/config/constants'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function LoginPage() {
  const { t } = useTranslation()
  return (
    <AuthLayout title={APP_NAME} subtitle={t('auth.subtitle')}>
      <LoginForm />
      <div className="mt-6 flex items-center justify-center gap-3">
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </AuthLayout>
  )
}
