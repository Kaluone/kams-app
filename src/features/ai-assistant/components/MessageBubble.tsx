import { Sparkles, User, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/utils'
import type { ChatMessage } from '@/shared/types/app.types'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'

  async function handleCopy() {
    await navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={cn('flex items-start gap-2.5', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
        )}
      >
        {isUser ? <User className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
      </div>
      <div
        className={cn(
          'group relative max-w-[80%] whitespace-pre-wrap rounded-card px-3.5 py-2.5 text-sm',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
        )}
      >
        {message.content}
        {!isUser && message.content && (
          <button
            onClick={handleCopy}
            className="absolute -bottom-2 -right-2 hidden rounded-full border border-border bg-background p-1 text-muted-foreground shadow-sm hover:text-foreground group-hover:block"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          </button>
        )}
      </div>
    </div>
  )
}
