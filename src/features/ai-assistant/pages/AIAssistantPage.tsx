import { PageHeader } from '@/shared/components/PageHeader'
import { ChatWindow } from '@/features/ai-assistant/components/ChatWindow'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function AIAssistantPage() {
  const { t } = useTranslation()
  return (
    <div>
      <PageHeader title={t('ai.title')} description={t('ai.subtitle')} />
      <ChatWindow />
    </div>
  )
}
