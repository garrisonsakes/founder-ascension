import type { Metadata } from 'next'
import AutomationMap from '@/components/automation/AutomationMap'

export const metadata: Metadata = {
  title: 'Automation Map | Founder Ascension',
  description: 'Visual automation pipeline — webhook routing, data flow, and system health',
}

export default function AutomationPage() {
  return <AutomationMap />
}
