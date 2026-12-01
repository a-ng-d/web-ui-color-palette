import { uid } from 'uid'
import chroma from 'chroma-js'
import { makeDefaultShift } from '@yelbolt/engine-ui-color-palette'
import { doScale } from '@unoff/utils'
import { getClosestColorName } from '@ui-lib/utils/colorNameHelper'
import { getDefaultPreset, getPresets } from '@ui-lib/stores'
import webConfig from './webConfig'
import type { SourceColorConfiguration } from '@yelbolt/engine-ui-color-palette'
import type createPalette from './bridge/creations/createPalette'

type TFn = Parameters<typeof getPresets>[0]

export type PaletteCreationPayload = Parameters<typeof createPalette>[0]

const buildRandomPalette = (t: TFn, limit: number): PaletteCreationPayload => {
  const sourceColors: Array<SourceColorConfiguration> = Array.from(
    { length: limit },
    () => {
      const hex = chroma.random().hex()
      const gl = chroma(hex).gl()
      return {
        name: getClosestColorName(hex),
        rgb: { r: gl[0], g: gl[1], b: gl[2] },
        source: 'DEFAULT' as const,
        id: uid(),
        isRemovable: false,
      }
    }
  )

  const preset =
    getPresets(t).find((p) => p.id === 'CUSTOM_10_100') ?? getDefaultPreset(t)

  return {
    data: {
      sourceColors,
      exchange: {
        id: '',
        name: (t as (key: string) => string)('settings.global.name.default'),
        description: '',
        preset,
        scale: doScale(preset.stops, preset.min, preset.max, preset.easing),
        shift: {
          chroma: makeDefaultShift('CHROMA'),
          hue: makeDefaultShift('HUE'),
        },
        areSourceColorsLocked: false,
        colors: [],
        colorSpace: 'OKLCH',
        visionSimulationMode: 'NONE',
        algorithmVersion: webConfig.versions.algorithmVersion,
        textColorsTheme: { lightColor: '#FFFFFF', darkColor: '#000000' },
      },
    },
  } as PaletteCreationPayload
}

export default buildRandomPalette
