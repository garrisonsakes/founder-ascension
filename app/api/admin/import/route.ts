import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { LeadCSVRowSchema, ImportTriggerSchema } from '@/lib/outbound/schemas'
import { dedupBatch } from '@/lib/outbound/dedup'
import { checkBatch } from '@/lib/outbound/suppression'

/** POST /api/admin/import — accept CSV data as JSON array, dedup, suppress, insert */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = ImportTriggerSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const rows = parsed.data.data ?? []
  if (rows.length === 0) {
    return NextResponse.json({ error: 'No data rows provided' }, { status: 400 })
  }

  // Validate each row
  const validRows = []
  let errorCount = 0
  for (const row of rows) {
    const result = LeadCSVRowSchema.safeParse(row)
    if (result.success) validRows.push(result.data)
    else errorCount++
  }

  // Dedup against existing leads
  const emails = validRows.map(r => r.email)
  const existingMap = await dedupBatch(emails)
  const dupCount = existingMap.size
  const newRows = validRows.filter(r => !existingMap.has(r.email.toLowerCase().trim()))

  // Suppress
  const newEmails = newRows.map(r => r.email)
  const suppressed = await checkBatch(newEmails)
  const suppressedCount = suppressed.size
  const finalRows = newRows.filter(r => !suppressed.has(r.email))

  // Create import record
  const { data: importRecord } = await supabaseAdmin
    .from('outbound_imports')
    .insert({
      source: parsed.data.source,
      filename: parsed.data.filename ?? null,
      status: 'processing',
      total_rows: rows.length,
      imported_count: 0,
      duplicate_count: dupCount,
      suppressed_count: suppressedCount,
      error_count: errorCount,
    })
    .select()
    .single()

  // Insert leads
  if (finalRows.length > 0) {
    const leadsToInsert = finalRows.map(r => ({
      ...r,
      source: parsed.data.source,
      import_id: importRecord?.id,
      status: 'new' as const,
    }))

    await supabaseAdmin.from('outbound_leads').insert(leadsToInsert)
  }

  // Update import record
  if (importRecord) {
    await supabaseAdmin
      .from('outbound_imports')
      .update({ status: 'completed', imported_count: finalRows.length })
      .eq('id', importRecord.id)
  }

  return NextResponse.json({
    import_id: importRecord?.id,
    total_rows: rows.length,
    imported: finalRows.length,
    duplicates: dupCount,
    suppressed: suppressedCount,
    errors: errorCount,
  }, { status: 201 })
}
