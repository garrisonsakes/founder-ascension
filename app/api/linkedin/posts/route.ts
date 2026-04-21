import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { analyzePostStyle } from '@/lib/linkedin/style-analyzer'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const limit = parseInt(searchParams.get('limit') ?? '50')
  const offset = parseInt(searchParams.get('offset') ?? '0')

  const { data, error, count } = await supabaseAdmin
    .from('linkedin_posts')
    .select('*', { count: 'exact' })
    .order('likes', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ posts: data, total: count })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { url, author_name, author_handle, post_content, likes, comments, reposts, impressions, post_date, tags } = body

  if (!post_content?.trim()) {
    return NextResponse.json({ error: 'post_content is required' }, { status: 400 })
  }

  // Run style analysis immediately on insert
  let style_analysis = null
  try {
    style_analysis = await analyzePostStyle(post_content.trim())
  } catch {
    // Store without analysis if Claude is unavailable
  }

  const { data, error } = await supabaseAdmin
    .from('linkedin_posts')
    .insert({
      url: url || null,
      author_name: author_name ?? '',
      author_handle: author_handle || null,
      post_content: post_content.trim(),
      likes: likes ?? 0,
      comments: comments ?? 0,
      reposts: reposts ?? 0,
      impressions: impressions ?? null,
      post_date: post_date || null,
      tags: tags ?? [],
      style_analysis,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ post: data })
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const { error } = await supabaseAdmin.from('linkedin_posts').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
