import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { useProfiles } from '@/shared/hooks/useProfiles'
import {
  useActionItems,
  useAddActionItem,
  useDeleteActionItem,
  useUpdateActionItem,
} from '@/features/meetings/hooks/useMeetingDetails'
import { ACTION_ITEM_STATUSES } from '@/config/constants'
import { formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { MeetingActionItem } from '@/shared/types/app.types'

export function ActionItemsList({ meetingId }: { meetingId: string }) {
  const { t } = useTranslation()
  const { data: items, isLoading } = useActionItems(meetingId)
  const { data: profiles } = useProfiles()
  const addMutation = useAddActionItem(meetingId)
  const updateMutation = useUpdateActionItem(meetingId)
  const deleteMutation = useDeleteActionItem(meetingId)

  const [description, setDescription] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [dueDate, setDueDate] = useState('')

  async function handleAdd() {
    if (!description.trim()) return
    const person = profiles?.find((p) => p.id === assignedTo)
    await addMutation.mutateAsync({
      description,
      assigned_to: assignedTo || null,
      assigned_to_name: person?.full_name ?? null,
      due_date: dueDate || null,
    })
    setDescription('')
    setAssignedTo('')
    setDueDate('')
  }

  function handleStatusChange(item: MeetingActionItem, status: MeetingActionItem['status']) {
    updateMutation.mutate({ id: item.id, input: { status } })
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{t('meetings.actionItems')}</h3>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t('common.loading')}</p>
      ) : !items || items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('meetings.noActionItems')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-2 rounded-md border border-border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">{item.description}</p>
                <p className="text-xs text-muted-foreground">
                  {item.assigned_to_name ?? t('common.notAssigned')}
                  {item.due_date && ` · ${t('meetings.dueDate')}: ${formatDate(item.due_date)}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Select value={item.status} onValueChange={(v) => handleStatusChange(item, v as MeetingActionItem['status'])}>
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTION_ITEM_STATUSES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {t(`enums.actionStatus.${value}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <StatusBadge status={item.status} label={t(`enums.actionStatus.${item.status}`)} className="hidden sm:inline-flex" />
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => deleteMutation.mutate(item.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-2 rounded-md border border-dashed border-border p-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            placeholder={t('meetings.newActionItem')}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <Select value={assignedTo} onValueChange={setAssignedTo}>
          <SelectTrigger className="sm:w-40">
            <SelectValue placeholder={t('meetings.responsible')} />
          </SelectTrigger>
          <SelectContent>
            {profiles?.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input type="date" className="sm:w-40" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <Button type="button" onClick={handleAdd} disabled={addMutation.isPending}>
          <Plus className="h-4 w-4" />
          {t('common.add')}
        </Button>
      </div>
    </div>
  )
}
