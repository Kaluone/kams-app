import { useState } from 'react'
import { Loader2, Sparkles, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { Textarea } from '@/shared/components/ui/textarea'
import { Button } from '@/shared/components/ui/button'
import { useUpdateMinutes } from '@/features/meetings/hooks/useMeetingDetails'
import { streamAIResponse } from '@/shared/lib/anthropic'
import { formatDate } from '@/shared/lib/utils'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { Meeting, MeetingParticipant } from '@/shared/types/app.types'

interface MinutesEditorProps {
  meeting: Meeting
  participants: MeetingParticipant[]
}

export function MinutesEditor({ meeting, participants }: MinutesEditorProps) {
  const { t } = useTranslation()
  const [minutes, setMinutes] = useState(meeting.minutes ?? '')
  const [generating, setGenerating] = useState(false)
  const updateMinutes = useUpdateMinutes(meeting.id)

  async function handleGenerate() {
    setGenerating(true)
    setMinutes('')
    try {
      const participantNames = participants.map((p) => p.name_if_external).filter(Boolean).join(', ') || 'Wahusika'
      const prompt = `Andika kumbukumbu za mkutano (meeting minutes) kwa Kiswahili kwa muundo: Tarehe, Waliopo, Agenda, Maamuzi, Vitendo.
Kichwa cha Mkutano: ${meeting.title}
Tarehe: ${formatDate(meeting.date)}
Mahali: ${meeting.venue}
Waliopo: ${participantNames}
Agenda: ${meeting.agenda ?? 'Haijaainishwa'}`

      await streamAIResponse({
        prompt,
        onChunk: (chunk) => setMinutes((prev) => prev + chunk),
      })
    } catch (err) {
      console.error(err)
      toast.error(t('meetings.aiError'))
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{t('meetings.minutes')}</h3>
        <Button type="button" size="sm" variant="outline" onClick={handleGenerate} disabled={generating}>
          {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {t('meetings.generateAi')}
        </Button>
      </div>
      <Textarea
        rows={10}
        value={minutes}
        onChange={(e) => setMinutes(e.target.value)}
        placeholder={t('meetings.minutesPlaceholder')}
      />
      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          onClick={() => updateMinutes.mutate(minutes)}
          disabled={updateMinutes.isPending}
        >
          <Save className="h-3.5 w-3.5" />
          {t('meetings.saveMinutes')}
        </Button>
      </div>
    </div>
  )
}
