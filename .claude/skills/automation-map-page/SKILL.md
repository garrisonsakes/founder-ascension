---
name: "Automation Map Page"
description: "Wire the automation map into the Next.js platform at /platform/automation. Use when setting up or modifying the automation dashboard route."
---

# Automation Map Page

## What This Skill Does

Creates and maintains the Next.js page route that hosts the automation map UI within the platform route group.

## File

`app/(platform)/platform/automation/page.tsx` — Server component that imports and renders `AutomationMap`.

## Pattern

```tsx
import type { Metadata } from 'next'
import AutomationMap from '@/components/automation/AutomationMap'

export const metadata: Metadata = {
  title: 'Automation Map | Unignorable',
  description: 'Visual automation pipeline',
}

export default function AutomationPage() {
  return <AutomationMap />
}
```

## Integration

- Lives within `(platform)` route group (authenticated)
- Full-screen layout (`h-screen`)
- No additional layout wrappers needed — map handles its own chrome
