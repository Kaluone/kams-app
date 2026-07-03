import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Loader2, Camera } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useUpdateOwnProfile, useUploadAvatar } from '@/features/settings/hooks/useAccount'
import { getInitials } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'

interface AccountFormValues {
  full_name: string
  phone: string
  department: string
}

export function AccountPage() {
  const { t } = useTranslation()
  const user = useAuth((s) => s.user)
  const profile = useAuth((s) => s.profile)
  const updateProfile = useUpdateOwnProfile()
  const uploadAvatar = useUploadAvatar()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit } = useForm<AccountFormValues>({
    defaultValues: {
      full_name: profile?.full_name ?? '',
      phone: profile?.phone ?? '',
      department: profile?.department ?? '',
    },
  })

  async function onSubmit(values: AccountFormValues) {
    if (!user) return
    setSubmitting(true)
    try {
      await updateProfile.mutateAsync({
        id: user.id,
        input: {
          full_name: values.full_name,
          phone: values.phone || null,
          department: values.department || null,
        },
      })
    } finally {
      setSubmitting(false)
    }
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file && user) {
      uploadAvatar.mutate({ userId: user.id, file })
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div>
      <PageHeader title={t('account.title')} description={t('account.subtitle')} />
      <Card className="max-w-xl">
        <CardContent className="flex flex-col gap-6 p-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-20 w-20">
                {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={profile.full_name} />}
                <AvatarFallback className="text-lg">{getInitials(profile?.full_name)}</AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadAvatar.isPending}
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-colors hover:bg-accent"
              >
                {uploadAvatar.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
            <div>
              <p className="text-sm font-medium">{t('account.photo')}</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sm text-primary hover:underline"
              >
                {t('account.changePhoto')}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="full_name">{t('account.fullName')}</Label>
              <Input id="full_name" {...register('full_name')} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">{t('account.phone')}</Label>
                <Input id="phone" {...register('phone')} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="department">{t('account.department')}</Label>
                <Input id="department" {...register('department')} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">{t('account.email')}</Label>
              <Input id="email" value={profile?.email ?? ''} disabled />
              <p className="text-xs text-muted-foreground">{t('account.emailReadonly')}</p>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {t('common.saveChanges')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
