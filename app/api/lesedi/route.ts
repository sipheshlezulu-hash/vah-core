import { NextResponse } from 'next/server'
import { runLesedi } from '@/lib/lesedi/runtime'

export async function POST(request: Request) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  const workspaceId = process.env.LESEDI_WORKSPACE_ID
  const allowed = (process.env.LESEDI_ALLOWED_USER_IDS || '').split(',').map(s => s.trim()).filter(Boolean)
  if (!url || !key || !workspaceId || !allowed.length || !process.env.OPENAI_API_KEY || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return NextResponse.json({ ok: false, error: 'Runtime not configured' }, { status: 503 })
  const auth = request.headers.get('Authorization') || ''
  if (!/^Bearer [^\s]+$/i.test(auth)) return NextResponse.json({ok:false,error:'Authentication required'},{status:401})
  try {
    const identity = await fetch(url + '/auth/v1/user', { headers: { apikey: key, Authorization: auth }, cache: 'no-store' })
    if (!identity.ok) return NextResponse.json({ok:false,error:'Invalid session'},{status:401})
    const user = await identity.json()
    if (!allowed.includes(user.id)) return NextResponse.json({ok:false,error:'Access denied'},{status:403})
    const body = await request.json().catch(() => null)
    const task = typeof body?.task === 'string' ? body.task.trim() : ''
    if (!task || task.length > 4000) return NextResponse.json({ok:false,error:'Task must contain 1–4000 characters'},{status:400})
    const result = await runLesedi({ task, workspaceId, userId: user.id })
    return NextResponse.json({ ok: true, orchestrator: 'Lesedi Chief', ...result }, {headers:{'Cache-Control':'no-store'}})
  } catch (error) {
    console.error('Lesedi runtime error', error)
    return NextResponse.json({ ok: false, error: 'Lesedi runtime failed' }, { status: 500 })
  }
}
