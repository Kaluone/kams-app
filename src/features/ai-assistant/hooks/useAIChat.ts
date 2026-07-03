import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAIStream } from '@/features/ai-assistant/hooks/useAIStream'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { ChatMessage } from '@/shared/types/app.types'

function createMessage(role: ChatMessage['role'], content: string): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    createdAt: new Date().toISOString(),
  }
}

export function useAIChat() {
  const { t } = useTranslation()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const { streamedText, isStreaming, start, stop } = useAIStream()

  async function sendMessage(prompt: string) {
    if (!prompt.trim() || isStreaming) return

    const userMessage = createMessage('user', prompt)
    setMessages((prev) => [...prev, userMessage])

    const context = messages
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Mtumiaji' : 'Msaidizi'}: ${m.content}`)
      .join('\n')

    try {
      const fullResponse = await start(prompt, context || undefined)
      setMessages((prev) => [...prev, createMessage('assistant', fullResponse)])
    } catch (err) {
      console.error(err)
      toast.error(t('ai.error'))
    }
  }

  function clearChat() {
    stop()
    setMessages([])
  }

  return { messages, streamedText, isStreaming, sendMessage, clearChat }
}
