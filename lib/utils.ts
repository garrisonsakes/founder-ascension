/**
 * Simple class name utility — merges class strings, filters falsy values.
 * Used by shadcn-style components (spotlight, liquid-glass-button, etc.)
 */
export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(' ')
}
