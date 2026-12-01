import { getPalette } from './bridge/db'
import { dispatch, t } from './bridge/context'
import type { FullConfiguration } from '@yelbolt/engine-ui-color-palette'
import type { SharedPaletteData } from './bridge/creations/createPaletteFromLink'

interface ShareLinkOptions {
  id?: string
  params?: Record<string, string>
}

const toPayload = (
  palette: FullConfiguration | SharedPaletteData,
  id: string
): SharedPaletteData => ({
  base: palette.base,
  themes: palette.themes,
  meta: { ...palette.meta, id },
})

export const buildShareLink = (
  palette: FullConfiguration | SharedPaletteData,
  options: ShareLinkOptions = {}
): string => {
  const id = options.id ?? palette.meta.id
  const params = new URLSearchParams({
    data: JSON.stringify(toPayload(palette, id)),
    ...options.params,
  })

  return `${window.location.origin}/palettes/${encodeURIComponent(id)}?${params.toString()}`
}

export const buildEmbedLink = (palette: FullConfiguration): string => {
  const { isPublished, isShared } = palette.meta.publicationStatus
  const origin = window.location.origin

  if (isPublished && isShared)
    return `${origin}/embed/${encodeURIComponent(palette.meta.id)}`

  const params = new URLSearchParams({
    data: JSON.stringify(toPayload(palette, palette.meta.id)),
  })
  return `${origin}/embed?${params.toString()}`
}

const copyLink = async (
  id: string,
  build: (palette: FullConfiguration) => string
): Promise<void> => {
  const palette = await getPalette(id)

  if (!palette) {
    dispatch('POST_MESSAGE', {
      type: 'ERROR',
      message: t('error.copyLinkNoPalette'),
    })
    return
  }

  try {
    await navigator.clipboard.writeText(build(palette))
  } catch {
    dispatch('POST_MESSAGE', {
      type: 'ERROR',
      message: t('error.copyLink'),
    })
  }
}

export const copyEmbedLink = (id: string) => copyLink(id, buildEmbedLink)

const copyShareLink = (id: string) =>
  copyLink(id, (palette) => buildShareLink(palette))

export default copyShareLink
