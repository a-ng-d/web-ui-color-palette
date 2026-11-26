import { getPalette } from './bridge/db'
import { dispatch, t } from './bridge/context'
import type { FullConfiguration } from '@yelbolt/engine-ui-color-palette'
import type { SharedPaletteData } from './bridge/creations/createPaletteFromLink'

interface ShareLinkOptions {
  id?: string
  params?: Record<string, string>
}

export const buildShareLink = (
  palette: FullConfiguration | SharedPaletteData,
  options: ShareLinkOptions = {}
): string => {
  const id = options.id ?? palette.meta.id
  const payload: SharedPaletteData = {
    base: palette.base,
    themes: palette.themes,
    meta: { ...palette.meta, id },
  }

  const params = new URLSearchParams({
    data: JSON.stringify(payload),
    ...options.params,
  })

  return `${window.location.origin}/palettes/${encodeURIComponent(id)}?${params.toString()}`
}

const copyShareLink = async (id: string): Promise<void> => {
  const palette = await getPalette(id)

  if (!palette) {
    dispatch('POST_MESSAGE', {
      type: 'ERROR',
      message: t('error.copyLinkNoPalette'),
    })
    return
  }

  const link = buildShareLink(palette)

  try {
    await navigator.clipboard.writeText(link)
  } catch {
    dispatch('POST_MESSAGE', {
      type: 'ERROR',
      message: t('error.copyLink'),
    })
  }
}

export default copyShareLink
