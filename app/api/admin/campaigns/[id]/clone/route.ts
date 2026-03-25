import { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { adminHandler, apiSuccess, apiError } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export const POST = adminHandler(async (req: NextRequest, ctx: unknown) => {
  const { id } = (ctx as { params: Promise<{ id: string }> }).params ? await (ctx as { params: Promise<{ id: string }> }).params : { id: '' }
  if (!id) return apiError('Campaign ID required', 400)

  const { data: original } = await supabaseAdmin
    .from('outbound_campaigns')
    .select('*')
    .eq('id', id)
    .single()

  if (!original) return apiError('Campaign not found', 404)

  const { data: clone } = await supabaseAdmin
    .from('outbound_campaigns')
    .insert({
      name: `${original.name} (Copy)`,
      description: original.description,
      status: 'draft',
      sequence_steps: original.sequence_steps,
      target_segment: original.target_segment,
      target_filters: original.target_filters,
    })
    .select('*')
    .single()

  return apiSuccess({ campaign: clone }, 201)
})
