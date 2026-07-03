// KAMS — Create user Edge Function (admin-only).
// Lets an admin create a new staff account from inside the app without opening
// the Supabase dashboard. The service-role key stays server-side and is never
// exposed to the browser. The caller must be a logged-in admin.
//
// Deploy: supabase functions deploy create-user
// (SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are injected automatically.)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const ALLOWED_ROLES = ['admin', 'officer', 'viewer']

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json(401, { error: 'Unauthorized' })

    const url = Deno.env.get('SUPABASE_URL') ?? ''
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    // 1. Verify the caller is a logged-in ADMIN.
    const caller = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } })
    const {
      data: { user },
    } = await caller.auth.getUser()
    if (!user) return json(401, { error: 'Unauthorized' })

    const { data: callerProfile } = await caller.from('profiles').select('role').eq('id', user.id).single()
    if (callerProfile?.role !== 'admin') return json(403, { error: 'Admins only' })

    // 2. Validate payload.
    const { email, password, full_name, role, department } = await req.json()
    if (!email || !password || !full_name) {
      return json(400, { error: 'Missing required fields' })
    }
    if (String(password).length < 6) {
      return json(400, { error: 'Password too short' })
    }
    const newRole = ALLOWED_ROLES.includes(role) ? role : 'officer'

    // 3. Create the user with the service role (bypasses RLS, confirms email).
    const admin = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name },
    })
    if (createErr || !created.user) {
      return json(400, { error: createErr?.message ?? 'Could not create user' })
    }

    // 4. The handle_new_user trigger inserts the profile row; set role/name/department.
    const { error: updErr } = await admin
      .from('profiles')
      .update({ full_name, role: newRole, department: department || null })
      .eq('id', created.user.id)
    if (updErr) return json(400, { error: updErr.message })

    return json(200, { id: created.user.id, email, role: newRole })
  } catch (err) {
    console.error('[create-user]', err)
    return json(500, { error: String(err) })
  }
})
