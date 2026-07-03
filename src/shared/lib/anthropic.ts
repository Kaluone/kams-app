import { supabase } from '@/shared/lib/supabase'

interface StreamAIResponseOptions {
  prompt: string
  context?: string
  onChunk?: (chunk: string) => void
  signal?: AbortSignal
}

/**
 * Streams a response from Claude via the KAMS Supabase Edge Function proxy
 * (`anthropic-proxy`). The ANTHROPIC_API_KEY lives server-side as a Supabase
 * secret and is never exposed to the browser. The call is authenticated with the
 * signed-in user's session token, so only logged-in KAMS users can use the AI.
 */
export async function streamAIResponse({
  prompt,
  context,
  onChunk,
  signal,
}: StreamAIResponseOptions): Promise<string> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    throw new Error('Huna kikao halali. Ingia tena ili kutumia AI Assistant.')
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/anthropic-proxy`, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      apikey: anonKey,
    },
    body: JSON.stringify({ prompt, context }),
  })

  if (!response.ok || !response.body) {
    const errBody = await response.text().catch(() => '')
    throw new Error(`AI proxy error (${response.status}): ${errBody}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let fullText = ''
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const data = line.slice(6).trim()
      if (!data || data === '[DONE]') continue

      try {
        const parsed = JSON.parse(data)
        if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
          fullText += parsed.delta.text
          onChunk?.(parsed.delta.text)
        }
      } catch {
        // ignore incomplete/non-JSON SSE lines
      }
    }
  }

  return fullText
}
