import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { analyzePostStyle, aggregateStyleProfile } from '@/lib/linkedin/style-analyzer'

/** Re-analyze a single post */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { post_id, post_ids, profile_name } = body

  // Single post re-analysis
  if (post_id) {
    const { data: post, error } = await supabaseAdmin
      .from('linkedin_posts')
      .select('id, post_content')
      .eq('id', post_id)
      .single()

    if (error || !post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

    const analysis = await analyzePostStyle(post.post_content)
    await supabaseAdmin
      .from('linkedin_posts')
      .update({ style_analysis: analysis })
      .eq('id', post_id)

    return NextResponse.json({ analysis })
  }

  // Aggregate multiple posts into a style profile
  if (post_ids && Array.isArray(post_ids) && post_ids.length >= 3) {
    const { data: posts, error } = await supabaseAdmin
      .from('linkedin_posts')
      .select('id, post_content, style_analysis')
      .in('id', post_ids)

    if (error || !posts?.length) return NextResponse.json({ error: 'Posts not found' }, { status: 404 })

    // Run analysis on any posts that don't have it yet
    const analyses = await Promise.all(
      posts.map(async (p) => {
        if (p.style_analysis) return p.style_analysis
        const a = await analyzePostStyle(p.post_content)
        await supabaseAdmin.from('linkedin_posts').update({ style_analysis: a }).eq('id', p.id)
        return a
      })
    )

    const name = profile_name ?? `Style Profile (${posts.length} posts)`
    const aggregated = await aggregateStyleProfile(analyses, posts.map(p => p.post_content), name)

    const { data: profile, error: profileErr } = await supabaseAdmin
      .from('linkedin_style_profiles')
      .insert({
        name,
        source_post_ids: post_ids,
        post_count: posts.length,
        analysis: aggregated,
      })
      .select()
      .single()

    if (profileErr) return NextResponse.json({ error: profileErr.message }, { status: 500 })
    return NextResponse.json({ profile })
  }

  return NextResponse.json({ error: 'Provide post_id or post_ids (min 3)' }, { status: 400 })
}
