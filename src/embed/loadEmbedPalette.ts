import { normalizeShift } from '@yelbolt/engine-ui-color-palette'
import { $palette, $themes } from '@ui-lib/stores'
import type {
  ThemeConfiguration,
  ViewConfiguration,
} from '@yelbolt/engine-ui-color-palette'
import type { SharedPaletteData } from '../data/bridge/creations/createPaletteFromLink'

export const loadEmbedPalette = ({ base, themes, meta }: SharedPaletteData) => {
  const theme = themes.find((item) => item.isEnabled) ?? themes[0]

  $palette.set({
    ...$palette.get(),
    id: meta.id,
    name: base.name,
    description: base.description,
    preset: base.preset,
    scale: theme?.scale ?? {},
    shift: {
      chroma: normalizeShift(base.shift?.chroma, 'CHROMA'),
      hue: normalizeShift(base.shift?.hue, 'HUE'),
    },
    areSourceColorsLocked: base.areSourceColorsLocked,
    colors: base.colors.map((color) => ({
      ...color,
      hue: { ...color.hue, shift: normalizeShift(color.hue?.shift, 'HUE') },
      chroma: {
        ...color.chroma,
        shift: normalizeShift(color.chroma?.shift, 'CHROMA'),
      },
    })),
    colorSpace: base.colorSpace,
    visionSimulationMode: theme?.visionSimulationMode ?? 'NONE',
    algorithmVersion: base.algorithmVersion,
    textColorsTheme: theme?.textColorsTheme ?? {
      lightColor: '#FFFFFF',
      darkColor: '#000000',
    },
    view: (base.view as ViewConfiguration) ?? 'PALETTE',
  })
  $themes.set(themes)
}

export const switchEmbedTheme = (themeId: string) => {
  const themes: Array<ThemeConfiguration> = $themes
    .get()
    .map((theme) => ({ ...theme, isEnabled: theme.id === themeId }))
  const active = themes.find((theme) => theme.isEnabled)
  if (!active) return

  $palette.setKey('scale', active.scale)
  $palette.setKey('visionSimulationMode', active.visionSimulationMode ?? 'NONE')
  $palette.setKey(
    'textColorsTheme',
    active.textColorsTheme ?? { lightColor: '#000000', darkColor: '#FFFFFF' }
  )
  $themes.set(themes)
}
