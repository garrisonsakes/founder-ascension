// Bland.ai API client for AI voice calls.

import { supabaseAdmin } from '@/lib/supabase'
import { buildWebsitePitchScript, buildFollowUpScript } from './call-scripts'

const BLAND_BASE = 'https://api.bland.ai/v1'

function getApiKey(): string {
  const key = process.env.BLAND_AI_API_KEY
  if (!key) throw new Error('BLAND_AI_API_KEY not set')
  return key
}

async function blandFetch(path: string, options: RequestInit = {}): Promise<unknown> {
  const res = await fetch(`${BLAND_BASE}${path}`, {
    ...options,
    headers: {
      'authorization': getApiKey(),
      'content-type': 'application/json',
      ...(options.headers ?? {}),
    },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Bland.ai error ${res.status}: ${text}`)
  }

  return res.json()
}

export interface InitiateCallResult {
  callId: string
  status: string
}

export async function initiateWebsitePitchCall(prospectId: string): Promise<InitiateCallResult> {
  // Fetch prospect details
  const { data: prospect } = await supabaseAdmin
    .from('gmaps_prospects')
    .select('id, name, category, phone, owner_name, city, preview_url, estimated_deal_value_low, estimated_deal_value_high, voice_agent_upsell')
    .eq('id', prospectId)
    .single()

  if (!prospect) throw new Error(`Prospect ${prospectId} not found`)
  if (!prospect.phone) throw new Error(`Prospect ${prospectId} has no phone number`)
  if (!prospect.preview_url) throw new Error(`Prospect ${prospectId} has no preview URL — generate site first`)

  const script = buildWebsitePitchScript({
    businessName: prospect.name,
    businessCategory: prospect.category,
    ownerName: prospect.owner_name,
    city: prospect.city,
    previewUrl: prospect.preview_url,
    dealValueLow: prospect.estimated_deal_value_low ?? 3000,
    dealValueHigh: prospect.estimated_deal_value_high ?? 10000,
    includeVoiceAgentUpsell: prospect.voice_agent_upsell ?? false,
  })

  const webhookUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/api/voice/webhook`

  const payload = {
    phone_number: prospect.phone,
    task: script.task,
    first_sentence: script.firstSentence,
    voice: script.voiceId,
    max_duration: script.maxDuration,
    record: true,
    webhook: webhookUrl,
    metadata: { prospect_id: prospectId },
    wait_for_greeting: true,
    amd: true, // answering machine detection
    reduce_latency: true,
    temperature: 0.7,
  }

  const result = await blandFetch('/calls', {
    method: 'POST',
    body: JSON.stringify(payload),
  }) as { call_id: string; status: string }

  // Create voice_call record
  const { data: callRecord } = await supabaseAdmin
    .from('voice_calls')
    .insert({
      prospect_id: prospectId,
      bland_call_id: result.call_id,
      phone_number: prospect.phone,
      business_name: prospect.name,
      business_category: prospect.category,
      preview_url: prospect.preview_url,
      script_variant: prospect.voice_agent_upsell ? 'website_pitch_upsell' : 'website_pitch',
      include_voice_agent_upsell: prospect.voice_agent_upsell ?? false,
      status: 'initiated',
      initiated_at: new Date().toISOString(),
    })
    .select('id')
    .single()

  // Update prospect
  await supabaseAdmin
    .from('gmaps_prospects')
    .update({
      call_id: callRecord?.id,
      last_called_at: new Date().toISOString(),
      status: 'called',
    })
    .eq('id', prospectId)

  return { callId: result.call_id, status: result.status }
}

export async function initiateFollowUpCall(prospectId: string, previousOutcome: string): Promise<InitiateCallResult> {
  const { data: prospect } = await supabaseAdmin
    .from('gmaps_prospects')
    .select('id, name, category, phone, owner_name, city, preview_url, estimated_deal_value_low, estimated_deal_value_high, voice_agent_upsell')
    .eq('id', prospectId)
    .single()

  if (!prospect) throw new Error(`Prospect ${prospectId} not found`)
  if (!prospect.phone) throw new Error(`No phone number`)
  if (!prospect.preview_url) throw new Error(`No preview URL`)

  const script = buildFollowUpScript({
    businessName: prospect.name,
    businessCategory: prospect.category,
    ownerName: prospect.owner_name,
    city: prospect.city,
    previewUrl: prospect.preview_url,
    dealValueLow: prospect.estimated_deal_value_low ?? 3000,
    dealValueHigh: prospect.estimated_deal_value_high ?? 10000,
    includeVoiceAgentUpsell: prospect.voice_agent_upsell ?? false,
    previousOutcome,
  })

  const result = await blandFetch('/calls', {
    method: 'POST',
    body: JSON.stringify({
      phone_number: prospect.phone,
      task: script.task,
      first_sentence: script.firstSentence,
      voice: script.voiceId,
      max_duration: script.maxDuration,
      record: true,
      webhook: `${process.env.NEXT_PUBLIC_SITE_URL}/api/voice/webhook`,
      metadata: { prospect_id: prospectId, is_followup: true },
      wait_for_greeting: true,
      amd: true,
      reduce_latency: true,
    }),
  }) as { call_id: string; status: string }

  await supabaseAdmin
    .from('voice_calls')
    .insert({
      prospect_id: prospectId,
      bland_call_id: result.call_id,
      phone_number: prospect.phone,
      business_name: prospect.name,
      business_category: prospect.category,
      preview_url: prospect.preview_url,
      script_variant: 'follow_up',
      include_voice_agent_upsell: prospect.voice_agent_upsell ?? false,
      status: 'initiated',
      initiated_at: new Date().toISOString(),
    })

  await supabaseAdmin
    .from('gmaps_prospects')
    .update({
      last_called_at: new Date().toISOString(),
    })
    .eq('id', prospectId)

  return { callId: result.call_id, status: result.status }
}

export async function getCallDetails(blandCallId: string): Promise<unknown> {
  return blandFetch(`/calls/${blandCallId}`)
}

// Parse Bland.ai webhook payload and update DB
export async function handleCallWebhook(payload: Record<string, unknown>): Promise<void> {
  const callId = payload.call_id as string
  const status = payload.status as string
  const duration = payload.call_length as number | undefined
  const recording = payload.recording_url as string | undefined
  const transcript = payload.concatenated_transcript as string | undefined
  const metadata = payload.metadata as Record<string, string> | undefined
  const prospectId = metadata?.prospect_id

  // Map Bland status to our status
  const mappedStatus = (() => {
    switch (status) {
      case 'completed': return 'completed'
      case 'no-answer': return 'no_answer'
      case 'voicemail': return 'voicemail'
      case 'busy': return 'busy'
      case 'failed': return 'failed'
      default: return status ?? 'completed'
    }
  })()

  // Simple sentiment analysis from transcript
  let outcome = 'unknown'
  let sentiment = 'neutral'
  if (transcript) {
    const lower = transcript.toLowerCase()
    if (/interested|sounds good|tell me more|yes|absolutely|let's do it|send me|schedule/.test(lower)) {
      outcome = 'interested'
      sentiment = 'positive'
    } else if (/call back|better time|in a meeting|call me|text me/.test(lower)) {
      outcome = 'callback_requested'
      sentiment = 'neutral'
    } else if (/not interested|don't need|have one|no thank|remove/.test(lower)) {
      outcome = 'not_interested'
      sentiment = 'negative'
    } else if (mappedStatus === 'voicemail') {
      outcome = 'voicemail'
    } else if (mappedStatus === 'no_answer') {
      outcome = 'no_answer'
    } else {
      outcome = 'answered'
    }
  } else if (mappedStatus === 'voicemail') {
    outcome = 'voicemail'
  } else if (mappedStatus === 'no_answer') {
    outcome = 'no_answer'
  }

  // Update voice_calls record
  await supabaseAdmin
    .from('voice_calls')
    .update({
      status: mappedStatus,
      duration_seconds: duration ? Math.round(duration) : null,
      outcome,
      transcript,
      recording_url: recording,
      sentiment,
      completed_at: new Date().toISOString(),
    })
    .eq('bland_call_id', callId)

  // Update prospect status
  if (prospectId) {
    const prospectUpdate: Record<string, unknown> = {
      call_outcome: outcome,
      last_called_at: new Date().toISOString(),
    }

    if (outcome === 'interested') prospectUpdate.status = 'pitched'
    else if (outcome === 'not_interested') prospectUpdate.status = 'lost'
    else if (outcome === 'callback_requested') prospectUpdate.status = 'called'

    await supabaseAdmin
      .from('gmaps_prospects')
      .update(prospectUpdate)
      .eq('id', prospectId)
  }
}
