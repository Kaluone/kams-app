// KAMS — Anthropic proxy Edge Function.
// Keeps ANTHROPIC_API_KEY server-side (never exposed to the browser), verifies the
// caller is a logged-in KAMS user, then streams Claude's SSE response straight back.
//
// Deploy:   supabase functions deploy anthropic-proxy
// Secret:   supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const KAMS_SYSTEM_PROMPT = `Wewe ni msaidizi wa ofisi wa kidijitali wa KaluAdmin Management System (KAMS),
ukifanya kazi katika ofisi za Frank Felix Kalungura (AutoRevenue Labs na Kasulu Prime Supermarket).

Unajua kufanya yafuatayo:
1. Kuandika barua rasmi za kibiashara (Kiswahili NA Kiingereza)
2. Kuzalisha kumbukumbu za mikutano (meeting minutes)
3. Kuzalisha ripoti za muhtasari wa ofisi
4. Kutafsiri hati (Kiswahili ↔ Kiingereza)
5. Kutafuta na kueleza rekodi kutoka KAMS

Kanuni:
- Jibu kwa lugha ambayo mtumiaji ametumia (Kiswahili au Kiingereza)
- Kwa barua rasmi, tumia muundo rasmi wa Tanzania
- Kwa kumbukumbu za mikutano, tumia muundo: Tarehe, Waliopo, Agenda, Maamuzi, Vitendo
- Ukweli na usahihi ni muhimu zaidi ya kasi`

const ANTHROPIC_MODEL = 'claude-sonnet-4-6'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 1. Require a valid, logged-in KAMS user.
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 2. Read the request payload.
    const { prompt, context } = await req.json()
    if (!prompt || typeof prompt !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing prompt' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 3. Server-side secret — never sent to the browser.
    const apiKey = Deno.env.get('ANTHROPIC_API_KEY')
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'AI not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 4. Call Anthropic with streaming enabled.
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: 2000,
        stream: true,
        system: KAMS_SYSTEM_PROMPT,
        messages: [
          ...(context ? [{ role: 'user', content: String(context) }] : []),
          { role: 'user', content: prompt },
        ],
      }),
    })

    if (!anthropicRes.ok || !anthropicRes.body) {
      const errText = await anthropicRes.text().catch(() => '')
      return new Response(JSON.stringify({ error: `Anthropic error ${anthropicRes.status}: ${errText}` }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 5. Pipe the SSE stream straight back to the client.
    return new Response(anthropicRes.body, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
      },
    })
  } catch (err) {
    console.error('[anthropic-proxy]', err)
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
