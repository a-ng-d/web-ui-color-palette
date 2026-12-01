import { doSpecificMode } from '@ui-lib/stores'
import webConfig, { webInactiveFeatures } from '../data/webConfig'
import type { Config } from '@ui-lib/types'

const HIDDEN_FEATURES = [
  'PREVIEW_FILTER_PASS',
  'PREVIEW_FILTER_FAIL',
  'PREVIEW_SCORES_WCAG_INTERVAL',
  'PREVIEW_SCORES_APCA_INTERVAL',
  'PREVIEW_SOURCE_JUMP',
  'PREVIEW_LOCK_SOURCE_COLORS',
  'COLORS_ADD',
  'PRESETS_CUSTOM_ADD',
  'ACTIONS',
  'EDIT',
  'PROPERTIES',
  'REPORT',
  'PUBLICATION',
  'PUBLISHING',
  'PUBLISH_PALETTE',
  'SHARE_LINK',
  'EMBED_LINK',
  'CREATE_PALETTE',
  'SIMULATE_PALETTE',
  'DOWNLOAD_EXPORT',
  'PRO_PLAN',
]

const HIDDEN_PREFIXES = [
  'EXPORT',
  'SETTINGS_VISION_SIMULATION_MODE',
  'SETTINGS_COLOR_SPACE',
  'PRICING',
  'DOCUMENT',
  'SYNC_LOCAL',
  'IMPORTS',
  'USER',
  'HELP',
  'INVOLVE',
  'MORE',
]

const isHidden = (name: string) =>
  HIDDEN_FEATURES.includes(name) ||
  HIDDEN_PREFIXES.some((prefix) => name.startsWith(prefix))

const embedConfig: Config = {
  ...webConfig,
  env: {
    ...webConfig.env,
    isEmbed: true,
    isMixpanelEnabled: false,
    isSentryEnabled: false,
    isPolarEnabled: false,
    isNotionEnabled: false,
    isMistralAiEnabled: false,
  },
  plan: {
    ...webConfig.plan,
    isProEnabled: false,
    isTrialEnabled: false,
    isCreditsEnabled: false,
  },
  features: doSpecificMode(
    [
      ...webInactiveFeatures,
      ...webConfig.features.map(({ name }) => name).filter(isHidden),
    ],
    [],
    []
  ),
}

export default embedConfig
