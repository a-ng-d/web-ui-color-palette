import type { DropdownOption } from '@unoff/ui'
import { uid } from 'uid'
import { useEffect, useMemo, useState } from 'preact/hooks'
import { Icon, layouts, SemanticMessage } from '@unoff/ui'
import { resolveIsCompact, resolveIsMobile } from '@ui-lib/utils/isCompact'
import Preview from '@ui-lib/ui/modules/Preview'
import { WithConfig, WithTranslation } from '@ui-lib/ui/components'
import { $palette, $themes } from '@ui-lib/stores'
import { useTranslate } from '@tolgee/react'
import { useStore } from '@nanostores/preact'
import { buildShareLink } from '../data/shareLink'
import { useEmbedSource } from './useEmbedSource'
import { loadEmbedPalette, switchEmbedTheme } from './loadEmbedPalette'
import type { SharedPaletteData } from '../data/bridge/creations/createPaletteFromLink'
import './embed.css'

/* eslint-disable @typescript-eslint/no-explicit-any -- HOC wrappers erase the wrapped component's prop types */
const WrappedPreview = WithConfig(WithTranslation(Preview as any) as any) as any
/* eslint-enable @typescript-eslint/no-explicit-any */

const SITE_URL = 'https://ui-color-palette.com'

const getWidth = () =>
  typeof document !== 'undefined' ? document.documentElement.clientWidth : 1280

interface EmbedPaletteProps {
  url: string
}

export default function EmbedPalette({ url }: EmbedPaletteProps) {
  const { t } = useTranslate()
  const source = useEmbedSource(url, t)
  const [width, setWidth] = useState(getWidth)
  const [hasFailed, setHasFailed] = useState(false)
  const palette = useStore($palette)
  const themes = useStore($themes)

  useEffect(() => {
    const onResize = () => setWidth(getWidth())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (source.status !== 'ready') return
    try {
      loadEmbedPalette(source.palette)
    } catch (error) {
      console.error('[embed] Palette could not be loaded:', error)
      setHasFailed(true)
    }
  }, [source])

  const themeOptions = useMemo((): Array<DropdownOption> => {
    const working =
      themes.length > 1
        ? themes.filter((theme) => theme.type === 'custom theme')
        : themes.filter((theme) => theme.type === 'default theme')

    return working.map(
      (theme) =>
        ({
          label:
            theme.type === 'default theme'
              ? t('themes.switchTheme.defaultTheme')
              : theme.name,
          value: theme.id,
          feature: 'SWITCH_THEME',
          type: 'OPTION',
          action: (e: Event) =>
            switchEmbedTheme((e.target as HTMLElement).dataset.value ?? ''),
        }) as DropdownOption
    )
  }, [themes, t])

  if (source.status === 'unavailable' || hasFailed)
    return (
      <div className="embed">
        <div className="embed__state">
          <SemanticMessage
            type="WARNING"
            message={t('embed.unavailable', 'This palette is not available.')}
          />
        </div>
      </div>
    )

  // Stores are filled in an effect: wait until they match the source
  if (source.status === 'loading' || palette.id !== source.palette.meta.id)
    return (
      <div className="embed">
        <div className={layouts.centered}>
          <Icon
            type="PICTO"
            iconName="spinner"
          />
        </div>
      </div>
    )

  const ready: SharedPaletteData = source.palette
  const creator = ready.meta.creatorIdentity?.creatorFullName
  const buildCtaUrl = () =>
    buildShareLink(ready, { id: uid(), params: { ref: 'embed' } })
  const refreshCtaUrl = (e: MouseEvent) => {
    // eslint-disable-next-line no-extra-semi
    ;(e.currentTarget as HTMLAnchorElement).href = buildCtaUrl()
  }

  return (
    <div className="embed">
      <header className="embed__header">
        <div className="embed__identity">
          <h1 className="embed__name">{palette.name}</h1>
          {creator && <span className="embed__creator">{creator}</span>}
        </div>
        <div className="embed__actions">
          <a
            className="embed__link"
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('embed.madeWith', 'Made with UI Color Palette')}
          </a>
          <a
            className="embed__cta"
            href={buildCtaUrl()}
            onClick={refreshCtaUrl}
            onAuxClick={refreshCtaUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('embed.cta', 'Create from this palette')}
          </a>
        </div>
      </header>
      <div className="embed__body">
        <WrappedPreview
          mode="INSPECT"
          isReadOnly
          service="MANAGE"
          userIdentity={{ id: '', fullName: '', avatar: '' }}
          userSession={{
            connectionStatus: 'UNCONNECTED',
            userId: '',
            userFullName: '',
            userAvatar: '',
          }}
          userConsent={[]}
          planStatus="UNPAID"
          trialStatus="UNUSED"
          trialRemainingTime={0}
          creditsCount={0}
          creditsRenewalDate={0}
          editor="web"
          documentWidth={width}
          isCompact={resolveIsCompact(width)}
          isMobile={resolveIsMobile(width)}
          id={palette.id}
          colors={palette.colors}
          preset={palette.preset}
          scale={palette.scale}
          shift={palette.shift}
          areSourceColorsLocked={palette.areSourceColorsLocked}
          themes={themes}
          colorSpace={palette.colorSpace}
          visionSimulationMode={palette.visionSimulationMode}
          algorithmVersion={palette.algorithmVersion}
          textColorsTheme={palette.textColorsTheme}
          themeOptions={themeOptions}
        />
      </div>
    </div>
  )
}
