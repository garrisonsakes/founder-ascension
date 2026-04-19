import { supabaseAdmin } from '@/lib/supabase'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export default async function PreviewPage({ params }: Props) {
  const { id } = await params

  const { data: site } = await supabaseAdmin
    .from('prospect_websites')
    .select('html, business_name, prospect_id')
    .eq('id', id)
    .single()

  if (!site?.html) notFound()

  // Track the view
  await supabaseAdmin
    .from('prospect_websites')
    .update({
      preview_views: supabaseAdmin.rpc('increment_preview_views', { website_id: id }),
      last_viewed_at: new Date().toISOString(),
    })
    .eq('id', id)

  // Serve the raw HTML directly
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{site.business_name} — Website Preview</title>
        {/* Preview banner styles */}
        <style>{`
          #preview-banner {
            position: fixed;
            top: 0; left: 0; right: 0;
            z-index: 99999;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            border-bottom: 2px solid #14b8a6;
            padding: 10px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif;
            box-shadow: 0 4px 24px rgba(0,0,0,0.4);
          }
          #preview-banner .label {
            font-size: 12px;
            color: #94a3b8;
            letter-spacing: 0.1em;
            text-transform: uppercase;
          }
          #preview-banner .title {
            font-size: 14px;
            font-weight: 700;
            color: #e2e8f0;
          }
          #preview-banner .claim-btn {
            background: linear-gradient(135deg, #14b8a6, #06b6d4);
            color: #000;
            font-weight: 700;
            font-size: 13px;
            padding: 8px 20px;
            border-radius: 8px;
            border: none;
            cursor: pointer;
            text-decoration: none;
            white-space: nowrap;
            box-shadow: 0 0 20px rgba(20,184,166,0.4);
            transition: all 0.2s;
          }
          #preview-banner .claim-btn:hover {
            box-shadow: 0 0 32px rgba(20,184,166,0.6);
            transform: translateY(-1px);
          }
          body { margin-top: 56px !important; }
        `}</style>
      </head>
      <body>
        {/* Preview banner */}
        <div id="preview-banner">
          <div>
            <div className="label">Website Preview</div>
            <div className="title">We built this for {site.business_name} — for FREE</div>
          </div>
          <a
            href={`/claim/${site.prospect_id}`}
            className="claim-btn"
          >
            Claim This Website →
          </a>
        </div>

        {/* Inject the generated HTML body content */}
        <div
          dangerouslySetInnerHTML={{
            __html: site.html
              .replace(/<!DOCTYPE[^>]*>/i, '')
              .replace(/<html[^>]*>/i, '')
              .replace(/<\/html>/i, '')
              .replace(/<head>[\s\S]*?<\/head>/i, '')
              .replace(/<body[^>]*>/i, '')
              .replace(/<\/body>/i, ''),
          }}
        />
      </body>
    </html>
  )
}
