import { trackActionEvent } from '@ui-lib/external/tracking'
import { countLocalPalettes, getWebFeature } from './webFeature'
import webConfig from './webConfig'
import { fetchRemotePalette, mapRemoteRow } from './remotePalette'
import jumpToPalette from './bridge/gets/jumpToPalette'
import getPalettesOnCurrentPage from './bridge/gets/getPalettesOnCurrentPage'
import { getPalette } from './bridge/db'
import createPaletteFromRemote from './bridge/creations/createPaletteFromRemote'
import createPaletteFromLink, {
  type SharedPaletteData,
} from './bridge/creations/createPaletteFromLink'
import { dispatch, t } from './bridge/context'
import type { ActionEvent } from '@ui-lib/types'
import type { WebAppState } from './AppStateContext'

export type PaletteUrlResolution =
  | 'resolved'
  | 'blocked'
  | 'not-found'
  | 'no-op'
  | 'limit-reached'

export const resolvePaletteFromUrl = async (
  id: string,
  search: string,
  currentUserId = '',
  appState?: WebAppState
): Promise<PaletteUrlResolution> => {
  const params = new URLSearchParams(search)
  const dataParam = params.get('data')

  if (!id && !dataParam) return 'no-op'

  if (id) {
    const local = await getPalette(id)
    if (local) {
      await jumpToPalette(id)
      return 'resolved'
    }
  }

  if (dataParam)
    try {
      const payload = JSON.parse(dataParam) as SharedPaletteData

      if (appState) {
        const count = await countLocalPalettes()
        if (
          getWebFeature(
            'LOCAL_PALETTES',
            appState.planStatus,
            appState.editor
          ).isReached(count)
        ) {
          dispatch('POST_MESSAGE', {
            type: 'WARNING',
            message: t('pricing.limit.message'),
          })
          return 'limit-reached'
        }
      }

      await createPaletteFromLink(payload)
      await getPalettesOnCurrentPage()

      if (appState && params.get('ref') === 'embed') {
        const event: ActionEvent = {
          feature: 'CREATE_PALETTE',
          colors: payload.base.colors.length,
          stops: payload.base.preset.stops.length,
          source: 'EMBED',
        }
        trackActionEvent(
          webConfig.env.isMixpanelEnabled,
          appState.userSession.userId,
          appState.userIdentity.id,
          appState.planStatus,
          appState.userConsent.find((consent) => consent.id === 'mixpanel')
            ?.isConsented ?? false,
          event
        )
      }

      return 'resolved'
    } catch (error) {
      console.error('[urlPalette] Malformed data param:', error)
    }

  if (id) {
    const result = await fetchRemotePalette(id, currentUserId)

    if (result.status === 'allowed') {
      await createPaletteFromRemote({ data: mapRemoteRow(result.row) })
      await getPalettesOnCurrentPage()
      return 'resolved'
    }

    if (result.status === 'blocked') return 'blocked'
  }

  dispatch('POST_MESSAGE', {
    type: 'ERROR',
    message: t('error.unfoundPalette'),
  })
  return 'not-found'
}
