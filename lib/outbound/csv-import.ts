import Papa from 'papaparse'
import { supabaseAdmin } from '@/lib/supabase'
import { LeadCSVRowSchema } from './schemas'
import { dedupBatch } from './dedup'
import { checkBatch } from './suppression'

export interface CSVImportResult {
  importId: string
  totalRows: number
  imported: number
  duplicates: number
  suppressed: number
  errors: number
  errorDetails: Array<{ row: number; error: string }>
}

/**
 * Parse and import a CSV string of leads.
 * Validates each row, deduplicates, checks suppressions, and bulk inserts.
 */
export async function importCSV(csvString: string, source: string = 'csv'): Promise<CSVImportResult> {
  // Parse CSV
  const { data: rows, errors: parseErrors } = Papa.parse(csvString, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h: string) => h.trim().toLowerCase().replace(/\s+/g, '_'),
  })

  if (parseErrors.length > 0) {
    throw new Error(`CSV parse errors: ${parseErrors.map(e => e.message).join(', ')}`)
  }

  // Create import record
  const { data: importRecord } = await supabaseAdmin
    .from('outbound_imports')
    .insert({
      source,
      status: 'processing',
      total_rows: rows.length,
      started_at: new Date().toISOString(),
    })
    .select('id')
    .single()

  const importId = importRecord?.id ?? 'unknown'
  const errorDetails: Array<{ row: number; error: string }> = []
  const validLeads: Array<Record<string, unknown>> = []

  // Validate each row
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] as Record<string, unknown>
    const result = LeadCSVRowSchema.safeParse(row)

    if (!result.success) {
      errorDetails.push({
        row: i + 1,
        error: result.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join('; '),
      })
      continue
    }

    validLeads.push({ ...result.data, source })
  }

  if (validLeads.length === 0) {
    await supabaseAdmin.from('outbound_imports').update({
      status: 'completed',
      error_count: errorDetails.length,
      errors: errorDetails,
      completed_at: new Date().toISOString(),
    }).eq('id', importId)

    return { importId, totalRows: rows.length, imported: 0, duplicates: 0, suppressed: 0, errors: errorDetails.length, errorDetails }
  }

  // Batch dedup
  const emails = validLeads.map(l => (l.email as string).toLowerCase().trim())
  const existing = await dedupBatch(emails)
  const suppressed = await checkBatch(emails)

  // Filter out duplicates and suppressed
  const toInsert = validLeads.filter(l => {
    const email = (l.email as string).toLowerCase().trim()
    return !existing.has(email) && !suppressed.has(email)
  })

  // Bulk insert
  if (toInsert.length > 0) {
    const insertRows = toInsert.map(l => ({
      email: (l.email as string).toLowerCase().trim(),
      first_name: l.first_name ?? null,
      last_name: l.last_name ?? null,
      company: l.company ?? null,
      title: l.title ?? null,
      linkedin_url: l.linkedin_url ?? null,
      revenue_tier: l.revenue_tier ?? null,
      industry: l.industry ?? null,
      source,
      import_id: importId,
      status: 'new',
    }))

    // Insert in batches of 100
    for (let i = 0; i < insertRows.length; i += 100) {
      const batch = insertRows.slice(i, i + 100)
      await supabaseAdmin.from('outbound_leads').insert(batch)
    }
  }

  // Update import record
  const result: CSVImportResult = {
    importId,
    totalRows: rows.length,
    imported: toInsert.length,
    duplicates: existing.size,
    suppressed: suppressed.size,
    errors: errorDetails.length,
    errorDetails,
  }

  await supabaseAdmin.from('outbound_imports').update({
    status: 'completed',
    imported_count: result.imported,
    duplicate_count: result.duplicates,
    suppressed_count: result.suppressed,
    error_count: result.errors,
    errors: result.errorDetails,
    completed_at: new Date().toISOString(),
  }).eq('id', importId)

  return result
}
