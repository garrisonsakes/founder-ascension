import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { scrapeAndQualify } from '@/lib/gmaps/scraper'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

// High-value target categories — businesses that can afford $3k-$20k
const DEFAULT_TARGETS = [
  'dentist', 'orthodontist', 'oral surgeon',
  'doctor', 'medical clinic', 'urgent care',
  'lawyer', 'law firm', 'attorney',
  'financial advisor', 'accountant', 'CPA',
  'real estate agent', 'real estate broker',
  'HVAC contractor', 'plumber', 'electrician',
  'roofing contractor', 'general contractor',
  'veterinarian', 'chiropractor', 'physical therapist',
  'auto dealer', 'car dealership',
  'restaurant', 'hair salon', 'auto repair shop',
]

/** POST /api/gmaps/scrape — trigger a scrape job */
export async function POST(req: NextRequest) {
  // Validate internal API key for cron calls
  const key = req.headers.get('x-api-key')
  const isInternal = key === process.env.INTERNAL_API_KEY

  // Also allow admin session (checked by proxy)
  if (!isInternal) {
    // Basic auth check — admin password header
    const adminKey = req.headers.get('x-admin-key')
    if (adminKey !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const body = await req.json().catch(() => ({}))
  const { city, state, categories, maxResults = 60 } = body as {
    city: string
    state: string
    categories?: string[]
    maxResults?: number
  }

  if (!city || !state) {
    return NextResponse.json({ error: 'city and state are required' }, { status: 400 })
  }

  const targets = categories && categories.length > 0 ? categories : DEFAULT_TARGETS

  const jobs = []
  for (const category of targets) {
    // Create job record
    const { data: job } = await supabaseAdmin
      .from('gmaps_scrape_jobs')
      .insert({
        search_query: `${category} in ${city}, ${state}`,
        city,
        state,
        category,
        status: 'running',
        started_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (!job) continue

    try {
      const result = await scrapeAndQualify(
        { query: category, city, state, maxResults },
        job.id
      )
      jobs.push({ category, jobId: job.id, ...result })
    } catch (err) {
      await supabaseAdmin
        .from('gmaps_scrape_jobs')
        .update({ status: 'failed', error: String(err), completed_at: new Date().toISOString() })
        .eq('id', job.id)
      jobs.push({ category, jobId: job.id, error: String(err) })
    }
  }

  const totalQualified = jobs.reduce((s, j) => s + (j.qualified ?? 0), 0)
  return NextResponse.json({ jobs, totalQualified }, { status: 200 })
}

/** GET /api/gmaps/scrape — list recent scrape jobs */
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('gmaps_scrape_jobs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ jobs: data })
}
