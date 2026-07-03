import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Badge } from '@/shared/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { useProfiles } from '@/shared/hooks/useProfiles'
import { useAddParticipant, useParticipants, useRemoveParticipant } from '@/features/meetings/hooks/useMeetingDetails'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function ParticipantsList({ meetingId }: { meetingId: string }) {
  const { t } = useTranslation()
  const { data: participants } = useParticipants(meetingId)
  const { data: profiles } = useProfiles()
  const addMutation = useAddParticipant(meetingId)
  const removeMutation = useRemoveParticipant(meetingId)
  const [userId, setUserId] = useState('')
  const [externalName, setExternalName] = useState('')

  async function handleAddUser() {
    if (!userId) return
    await addMutation.mutateAsync({ user_id: userId })
    setUserId('')
  }

  async function handleAddExternal() {
    if (!externalName.trim()) return
    await addMutation.mutateAsync({ name_if_external: externalName.trim() })
    setExternalName('')
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{t('meetings.participants')}</h3>

      <div className="flex flex-wrap gap-2">
        {participants?.map((participant) => {
          const profile = profiles?.find((p) => p.id === participant.user_id)
          const label = profile?.full_name ?? participant.name_if_external ?? '—'
          return (
            <Badge key={participant.id} variant="secondary" className="flex items-center gap-1.5 pr-1">
              {label}
              <button
                type="button"
                onClick={() => removeMutation.mutate(participant.id)}
                className="rounded-full p-0.5 hover:bg-black/10"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )
        })}
        {(!participants || participants.length === 0) && (
          <p className="text-sm text-muted-foreground">{t('meetings.noParticipants')}</p>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Select value={userId} onValueChange={setUserId}>
          <SelectTrigger className="sm:w-52">
            <SelectValue placeholder={t('meetings.addSystemUser')} />
          </SelectTrigger>
          <SelectContent>
            {profiles?.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="button" variant="outline" onClick={handleAddUser} disabled={!userId || addMutation.isPending}>
          <Plus className="h-4 w-4" />
          {t('common.add')}
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder={t('meetings.externalPlaceholder')}
          value={externalName}
          onChange={(e) => setExternalName(e.target.value)}
        />
        <Button type="button" variant="outline" onClick={handleAddExternal} disabled={!externalName.trim() || addMutation.isPending}>
          <Plus className="h-4 w-4" />
          {t('meetings.addExternal')}
        </Button>
      </div>
    </div>
  )
}
