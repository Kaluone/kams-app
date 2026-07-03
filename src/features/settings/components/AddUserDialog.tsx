import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, UserPlus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { useCreateUser } from '@/features/settings/hooks/useUserManagement'
import { useAuditLog } from '@/shared/hooks/useAuditLog'
import { useTranslation } from '@/shared/i18n/useTranslation'

const schema = z.object({
  full_name: z.string().min(1, 'settings.fullNameRequired'),
  email: z.string().email('settings.emailInvalid'),
  password: z.string().min(6, 'settings.passwordMin'),
  role: z.enum(['admin', 'officer', 'viewer']),
  department: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function AddUserDialog() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const createUser = useCreateUser()
  const { logEvent } = useAuditLog()

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'officer' },
  })

  async function onSubmit(values: FormValues) {
    await createUser.mutateAsync({
      full_name: values.full_name,
      email: values.email,
      password: values.password,
      role: values.role,
      department: values.department || undefined,
    })
    await logEvent({
      eventType: 'user.create',
      tableName: 'profiles',
      description: `Mtumiaji mpya "${values.full_name}" (${values.email}) ameongezwa kama ${values.role}`,
    })
    reset({ role: 'officer', full_name: '', email: '', password: '', department: '' })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus className="h-4 w-4" />
          {t('settings.addUser')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('settings.addUserTitle')}</DialogTitle>
          <DialogDescription>{t('settings.addUserDesc')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="full_name">{t('settings.fullName')}</Label>
            <Input id="full_name" {...register('full_name')} />
            {errors.full_name && <p className="text-xs text-destructive">{t(errors.full_name.message ?? '')}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">{t('settings.email')}</Label>
            <Input id="email" type="email" {...register('email')} />
            {errors.email && <p className="text-xs text-destructive">{t(errors.email.message ?? '')}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">{t('settings.password')}</Label>
            <Input id="password" type="text" {...register('password')} />
            {errors.password ? (
              <p className="text-xs text-destructive">{t(errors.password.message ?? '')}</p>
            ) : (
              <p className="text-xs text-muted-foreground">{t('settings.passwordHint')}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t('settings.role')}</Label>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(['admin', 'officer', 'viewer'] as const).map((r) => (
                        <SelectItem key={r} value={r}>
                          {t(`roles.${r}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="department">{t('settings.department')}</Label>
              <Input id="department" {...register('department')} />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={createUser.isPending}>
              {createUser.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t('settings.create')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
