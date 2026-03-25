'use client'

import { useState } from 'react'

interface Column {
  key: string
  label: string
  sortable?: boolean
  render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode
}

interface Props {
  columns: Column[]
  data: Record<string, unknown>[]
  onSort?: (key: string, dir: 'asc' | 'desc') => void
  pagination?: { page: number; totalPages: number; total: number; pageSize: number; onPageChange: (p: number) => void }
  onRowClick?: (row: Record<string, unknown>) => void
}

export default function DataTable({ columns, data, onSort, pagination, onRowClick }: Props) {
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const handleSort = (key: string) => {
    const dir = sortKey === key && sortDir === 'asc' ? 'desc' : 'asc'
    setSortKey(key)
    setSortDir(dir)
    onSort?.(key, dir)
  }

  const from = pagination ? (pagination.page - 1) * pagination.pageSize + 1 : 0
  const to = pagination ? Math.min(pagination.page * pagination.pageSize, pagination.total) : 0

  return (
    <div className="rounded-2xl overflow-hidden bg-[#0c111d]">
      <table className="w-full">
        <thead>
          <tr className="bg-[#070b14]">
            {columns.map(col => (
              <th
                key={col.key}
                className={`px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-600 border-b border-slate-400/[0.04] ${col.sortable ? 'cursor-pointer select-none hover:text-slate-400' : ''}`}
                onClick={() => col.sortable && handleSort(col.key)}
              >
                <span className="flex items-center gap-1.5">
                  {col.label}
                  {col.sortable && sortKey === col.key && (
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" className={`text-teal-500 ${sortDir === 'desc' ? 'rotate-180' : ''}`}>
                      <path d="M4 1l3 4H1l3-4z" />
                    </svg>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-5 py-16 text-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-12 h-12 mx-auto text-slate-700 mb-4">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                <p className="text-[15px] font-semibold text-slate-300">No data yet</p>
                <p className="text-[13px] text-slate-600 mt-1">Data will appear here once available</p>
              </td>
            </tr>
          ) : data.map((row, i) => (
            <tr
              key={i}
              className={`border-l-[3px] border-transparent transition-colors duration-150 hover:bg-teal-500/[0.02] hover:border-teal-500/30 ${onRowClick ? 'cursor-pointer' : ''} ${i % 2 === 1 ? 'bg-white/[0.008]' : ''}`}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map(col => (
                <td key={col.key} className="px-5 py-3.5 text-[13px] text-slate-200">
                  {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 bg-[#070b14] border-t border-slate-400/[0.04]">
          <span className="text-xs text-slate-600">Showing {from}–{to} of {pagination.total}</span>
          <div className="flex gap-1.5">
            <button
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="h-8 px-3 rounded-full text-xs font-medium text-slate-400 bg-[#0c111d] border border-slate-400/[0.06] hover:border-teal-500/20 disabled:opacity-30 transition-colors"
            >
              Prev
            </button>
            <button
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="h-8 px-3 rounded-full text-xs font-medium text-slate-400 bg-[#0c111d] border border-slate-400/[0.06] hover:border-teal-500/20 disabled:opacity-30 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
