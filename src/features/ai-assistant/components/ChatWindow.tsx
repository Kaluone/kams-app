import { useEffect, useRef, useState } from 'react'
import { Send, Trash2, Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import { ContextSelector } from '@/features/ai-assistant/components/ContextSelector'
import { MessageBubble } from '@/features/ai-assistant/components/MessageBubble'
import { useAIChat } from '@/features/ai-assistant/hooks/useAIChat'
import { QUICK_ACTIONS, type QuickActionId } from '@/features/ai-assistant/services/aiService'
import { useTranslation } from '@/shared/i18n/useTranslation'

export function ChatWindow() {
  const { t } = useTranslation()
  const { messages, streamedText, isStreaming, sendMessage, clearChat } = useAIChat()
  const [action, setAction] = useState<QuickActionId>('free')
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamedText])

  function handleSelectAction(id: QuickActionId) {
    setAction(id)
    const template = QUICK_ACTIONS.find((a) => a.id === id)?.prompt ?? ''
    setInput(template)
  }

  async function handleSend() {
    const prompt = input
    setInput('')
    await sendMessage(prompt)
  }

  return (
    <div className="flex h-[calc(100svh-8rem)] flex-col gap-3 rounded-card border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <ContextSelector selected={action} onSelect={handleSelectAction} />
        <Button variant="ghost" size="sm" onClick={clearChat} disabled={messages.length === 0}>
          <Trash2 className="h-3.5 w-3.5" />
          {t('ai.clear')}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto rounded-md bg-muted/20 p-4">
        {messages.length === 0 && !isStreaming ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
            <Sparkles className="h-8 w-8" />
            <p className="text-sm">{t('ai.emptyState')}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isStreaming && (
              <MessageBubble
                message={{ id: 'streaming', role: 'assistant', content: streamedText || '...', createdAt: '' }}
              />
            )}
            <div ref={scrollRef} />
          </div>
        )}
      </div>

      <div className="flex items-end gap-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder={t('ai.placeholder')}
          rows={2}
          className="flex-1 resize-none"
        />
        <Button onClick={handleSend} disabled={isStreaming || !input.trim()}>
          {isStreaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
