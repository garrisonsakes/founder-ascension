import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { generateLinkedInPosts, type PostType } from '@/lib/linkedin/post-generator'
import type { AggregatedStyleProfile } from '@/lib/linkedin/style-analyzer'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { topic, post_type, style_profile_id, variant_count = 3 } = body

  if (!topic?.trim()) return NextResponse.json({ error: 'topic is required' }, { status: 400 })
  if (!post_type) return NextResponse.json({ error: 'post_type is required' }, { status: 400 })
  if (!style_profile_id) return NextResponse.json({ error: 'style_profile_id is required' }, { status: 400 })

  const { data: profileRow, error: profileErr } = await supabaseAdmin
    .from('linkedin_style_profiles')
    .select('id, analysis')
    .eq('id', style_profile_id)
    .single()

  if (profileErr || !profileRow) return NextResponse.json({ error: 'Style profile not found' }, { status: 404 })

  const profile = profileRow.analysis as AggregatedStyleProfile
  const posts = await generateLinkedInPosts(topic.trim(), post_type as PostType, profile, variant_count)

  // Persist generated posts
  const rows = posts.map(p => ({
    style_profile_id,
    post_type: p.post_type,
    topic: p.topic,
    generated_content: p.content,
    variant_index: p.variant_index,
    status: 'draft',
  }))

  const { data: saved, error: saveErr } = await supabaseAdmin
    .from('generated_linkedin_posts')
    .insert(rows)
    .select()

  if (saveErr) return NextResponse.json({ error: saveErr.message }, { status: 500 })
  return NextResponse.json({ posts: saved })
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const profile_id = searchParams.get('profile_id')
  const limit = parseInt(searchParams.get('limit') ?? '20')

  let query = supabaseAdmin
    .from('generated_linkedin_posts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (profile_id) query = query.eq('style_profile_id', profile_id)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ posts: data })
}

export async function PATCH(req: NextRequest) {
  const { id, status } = await req.json()
  if (!id || !status) return NextResponse.json({ error: 'id and status required' }, { status: 400 })

  const { error } = await supabaseAdmin
    .from('generated_linkedin_posts')
    .update({ status })
    .eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
