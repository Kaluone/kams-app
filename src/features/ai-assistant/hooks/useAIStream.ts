import { useCallback, useRef, useState } from 'react'
import { streamAIResponse } from '@/features/ai-assistant/services/aiService'

export function useAIStream() {
  const [streamedText, setStreamedText] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const start = useCallback(async (prompt: string, context?: string): Promise<string> => {
    setStreamedText('')
    setError(null)
    setIsStreaming(true)
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const full = await streamAIResponse({
        prompt,
        context,
        signal: controller.signal,
        onChunk: (chunk) => setStreamedText((prev) => prev + chunk),
      })
      return full
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Hitilafu isiyojulikana'
      setError(message)
      throw err
    } finally {
      setIsStreaming(false)
      abortRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  return { streamedText, isStreaming, error, start, stop }
}
