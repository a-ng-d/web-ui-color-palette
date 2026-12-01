import { FeatureStatus } from '@unoff/utils'
import isValidPaletteConfiguration from '@ui-lib/utils/isValidPaletteConfiguration'
import webConfig from './webConfig'
import { getAllPalettes } from './bridge/db'
import type { Service } from '@ui-lib/types'

export const getWebFeature = (
  name: string,
  planStatus: string,
  editor: string
) =>
  new FeatureStatus({
    features: webConfig.features,
    featureName: name,
    planStatus,
    currentService: 'MANAGE' as Service,
    currentEditor: editor,
  } as ConstructorParameters<typeof FeatureStatus>[0])

export const countLocalPalettes = async (): Promise<number> =>
  (await getAllPalettes()).filter(isValidPaletteConfiguration).length
