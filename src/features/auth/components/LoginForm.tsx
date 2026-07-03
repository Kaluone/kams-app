import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Loader2 } from 'lucide-react'
import { signInWithPassword } from '@/features/auth/services/authService'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function LoginForm() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [submitting, setSubmitting] = useState(false)

  const loginSchema = z.object({
    email: z.string().min(1, t('auth.emailRequired')).email(t('auth.emailInvalid')),
    password: z.string().min(6, t('auth.passwordMin')),
  })
  type LoginFormValues = z.infer<typeof loginSchema>

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  async function onSubmit(values: LoginFormValues) {
    setSubmitting(true)
    try {
      await signInWithPassword(values.email, values.password)
      toast.success(t('auth.signInSuccess'))
      navigate('/dashboard', { replace: true })
    } catch (err) {
      console.error(err)
      toast.error(t('auth.signInError'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">{t('auth.email')}</Label>
        <Input id="email" type="email" placeholder="wewe@ofisi.co.tz" {...register('email')} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">{t('auth.password')}</Label>
        <Input id="password" type="password" placeholder="••••••••" {...register('password')} />
        {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
      </div>

      <Button type="submit" disabled={submitting} className="mt-2">
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {t('auth.signIn')}
      </Button>
    </form>
  )
}
