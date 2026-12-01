import { useEffect, useState } from 'preact/hooks'
import { fetchSharedPalette } from '../data/remotePalette'
import buildRandomPalette from '../data/buildRandomPalette'
import { buildPaletteFromCreation } from '../data/bridge/creations/createPalette'
import embedConfig from './embedConfig'
import type { ViewPaletteStatus } from '@ui-lib/ui/services/ViewPalette'
import type { SharedPaletteData } from '../data/bridge/creations/createPaletteFromLink'

export interface EmbedSource {
  status: ViewPaletteStatus
  palette?: SharedPaletteData
}

const parseSegment = (pathname: string): string =>
  decodeURIComponent(pathname.replace(/^\/embed\/?/, '').split('/')[0] ?? '')

const isValidPayload = (payload: unknown): payload is SharedPaletteData => {
  const { base, themes, meta } = (payload ?? {}) as Partial<SharedPaletteData>
  return (
    Array.isArray(base?.colors) &&
    Array.isArray(base?.preset?.stops) &&
    Array.isArray(themes) &&
    themes.length > 0 &&
    typeof meta?.id === 'string' &&
    meta.id !== ''
  )
}

const parseData = (raw: string | null): SharedPaletteData | null => {
  if (!raw) return null
  try {
    const payload: unknown = JSON.parse(raw)
    return isValidPayload(payload) ? payload : null
  } catch {
    return null
  }
}

export const useEmbedSource = (
  url: string,
  t: Parameters<typeof buildRandomPalette>[0]
): EmbedSource => {
  const [source, setSource] = useState<EmbedSource>({ status: 'LOADING' })

  useEffect(() => {
    let isCancelled = false
    const [pathname, query = ''] = url.split('#')[0].split(/\?(.*)/s)
    const segment = parseSegment(pathname)
    const data = parseData(new URLSearchParams(query).get('data'))
    const done = (next: EmbedSource) => !isCancelled && setSource(next)

    if (segment === 'random') {
      const palette = buildPaletteFromCreation(
        buildRandomPalette(t, embedConfig.limits.sourceColors ?? 5)
      )
      done({ status: 'READY', palette })
    } else if (data) done({ status: 'READY', palette: data })
    else if (segment)
      fetchSharedPalette(segment)
        .then((palette) =>
          done(
            isValidPayload(palette)
              ? { status: 'READY', palette }
              : { status: 'UNAVAILABLE' }
          )
        )
        .catch(() => done({ status: 'UNAVAILABLE' }))
    else done({ status: 'UNAVAILABLE' })

    return () => {
      isCancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

  return source
}
