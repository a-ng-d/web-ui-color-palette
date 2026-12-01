import { commons, yelboltColors, yelboltModes, yelboltTypes } from '@unoff/ui'

if (typeof window !== 'undefined')
  (
    window as unknown as { __unoffThemeTokens: Record<string, unknown> }
  ).__unoffThemeTokens = { commons, yelboltColors, yelboltModes, yelboltTypes }
