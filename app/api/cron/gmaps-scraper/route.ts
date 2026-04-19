import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

// Target cities to auto-scrape — expand this list to scale
const SCRAPE_CITIES = [
  { city: 'Phoenix', state: 'AZ' },
  { city: 'Las Vegas', state: 'NV' },
  { city: 'Austin', state: 'TX' },
  { city: 'Dallas', state: 'TX' },
  { city: 'Houston', state: 'TX' },
  { city: 'Miami', state: 'FL' },
  { city: 'Orlando', state: 'FL' },
  { city: 'Atlanta', state: 'GA' },
  { city: 'Charlotte', state: 'NC' },
  { city: 'Nashville', state: 'TN' },
  { city: 'Denver', state: 'CO' },
  { city: 'Salt Lake City', state: 'UT' },
  { city: 'San Antonio', state: 'TX' },
  { city: 'Jacksonville', state: 'FL' },
  { city: 'Columbus', state: 'OH' },
]

// High-ROI categories to scrape first
const PRIORITY_CATEGORIES = [
  'dentist', 'orthodontist', 'HVAC contractor',
  'plumber', 'electrician', 'roofing contractor',
  'lawyer', 'chiropractor', 'veterinarian',
]

/** GET /api/cron/gmaps-scraper — runs daily to find new prospects */
export async function GET(req: NextRequest) {
  const key = req.headers.get('x-api-key')
  if (key !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Pick a random city from the list each run to spread coverage
  const city = SCRAPE_CITIES[Math.floor(Math.random() * SCRAPE_CITIES.length)]

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL}/api/gmaps/scrape`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': process.env.INTERNAL_API_KEY ?? '',
        },
        body: JSON.stringify({
          city: city.city,
          state: city.state,
          categories: PRIORITY_CATEGORIES,
          maxResults: 60,
        }),
      }
    )
    const data = await res.json()
    return NextResponse.json({ city, ...data })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
