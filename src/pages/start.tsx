import { useLocation } from 'preact-iso'
import { useEffect, useRef } from 'preact/hooks'
import { trackActionEvent } from '@ui-lib/external/tracking'
import { useTranslate } from '@tolgee/react'
import { countLocalPalettes, getWebFeature } from '../data/webFeature'
import webConfig from '../data/webConfig'
import buildRandomPalette from '../data/buildRandomPalette'
import createPalette from '../data/bridge/creations/createPalette'
import { useAppState } from '../data/AppStateContext'

const FALLBACK_PATH = '/palettes/local'

export default function StartPage() {
  const { route } = useLocation()
  const { state } = useAppState()
  const { t } = useTranslate()
  const hasStarted = useRef(false)

  useEffect(() => {
    if (!state.isLoaded || hasStarted.current) return
    hasStarted.current = true

    const run = async () => {
      const createFeature = getWebFeature(
        'CREATE_PALETTE',
        state.planStatus,
        state.editor
      )
      const localFeature = getWebFeature(
        'LOCAL_PALETTES',
        state.planStatus,
        state.editor
      )
      const count = await countLocalPalettes()

      if (!createFeature.isActive() || localFeature.isReached(count))
        return route(FALLBACK_PATH, true)

      const limit =
        getWebFeature('COLORS_ADD', state.planStatus, state.editor).limit ?? 5
      const payload = buildRandomPalette(t, limit)
      const { sourceColors, exchange } = payload.data
      const preset = exchange.preset
      const id = await createPalette(payload)

      trackActionEvent(
        webConfig.env.isMixpanelEnabled,
        state.userSession.userId,
        state.userIdentity.id,
        state.planStatus,
        state.userConsent.find((consent) => consent.id === 'mixpanel')
          ?.isConsented ?? false,
        {
          feature: 'CREATE_PALETTE',
          colors: sourceColors.length,
          stops: preset.stops.length,
        }
      )

      route(`/palettes/${encodeURIComponent(id)}`, true)
    }

    run().catch((error) => {
      console.error('[start] Palette creation failed:', error)
      route(FALLBACK_PATH, true)
    })
  }, [state.isLoaded])

  return null
}
