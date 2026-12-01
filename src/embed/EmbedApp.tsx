import { uid } from 'uid'
import { useEffect } from 'preact/hooks'
import ViewPalette from '@ui-lib/ui/services/ViewPalette'
import { WithConfig, WithTranslation } from '@ui-lib/ui/components'
import { $userTheme } from '@ui-lib/stores'
import { ConfigProvider, ThemeProvider } from '@ui-lib/config'
import { TolgeeProvider, useTranslate } from '@tolgee/react'
import { getTolgee } from '../data/tolgee'
import { buildShareLink } from '../data/shareLink'
import '@ui-lib/ui/stylesheets/app.css'
import '../ui/themeTokens'
import { useEmbedSource } from './embedSource'
import embedConfig from './embedConfig'
import type { UserTheme } from '@ui-lib/types'

/* eslint-disable @typescript-eslint/no-explicit-any -- HOC wrappers erase the wrapped component's prop types */
const WrappedViewPalette = WithConfig(
  WithTranslation(ViewPalette as any) as any
) as any
/* eslint-enable @typescript-eslint/no-explicit-any */

const USER_THEMES: UserTheme[] = ['light', 'dark', 'system']
const SET_THEME_MESSAGE = 'UICP_SET_THEME'

const isUserTheme = (value: unknown): value is UserTheme =>
  USER_THEMES.includes(value as UserTheme)

const useEmbedTheme = (search: string) => {
  useEffect(() => {
    const param = new URLSearchParams(search).get('theme')
    if (isUserTheme(param)) $userTheme.set(param)

    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const data = event.data as { type?: unknown; theme?: unknown } | null
      if (data?.type !== SET_THEME_MESSAGE || !isUserTheme(data.theme)) return
      $userTheme.set(data.theme)
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [search])
}

const useEmbedBridge = () => {
  useEffect(() => {
    const onMessage = (event: Event) => {
      const message = (event as CustomEvent).detail?.message?.pluginMessage
      if (message?.type === 'CREATE_FROM_PALETTE')
        window.open(
          buildShareLink(message.data, { id: uid(), params: { ref: 'embed' } }),
          '_blank',
          'noopener'
        )
      if (message?.type === 'OPEN_IN_BROWSER')
        window.open(message.data.url, '_blank', 'noopener')
    }

    window.addEventListener('pluginMessage', onMessage)
    return () => window.removeEventListener('pluginMessage', onMessage)
  }, [])
}

interface EmbedAppProps {
  url: string
}

function EmbedView({ url }: EmbedAppProps) {
  const { t } = useTranslate()
  const source = useEmbedSource(url, t)
  useEmbedTheme(url.split('#')[0].split('?')[1] ?? '')
  useEmbedBridge()

  return (
    <div id="app">
      <main>
        <WrappedViewPalette
          status={source.status}
          palette={source.palette}
        />
      </main>
    </div>
  )
}

export default function EmbedApp({ url }: EmbedAppProps) {
  return (
    <TolgeeProvider
      tolgee={getTolgee()}
      fallback="..."
    >
      <ConfigProvider
        limits={embedConfig.limits}
        env={embedConfig.env}
        plan={embedConfig.plan}
        dbs={embedConfig.dbs}
        urls={embedConfig.urls}
        versions={embedConfig.versions}
        features={embedConfig.features}
        lang={embedConfig.lang}
      >
        <ThemeProvider
          theme={embedConfig.env.ui}
          mode={embedConfig.env.colorMode}
        >
          <EmbedView url={url} />
        </ThemeProvider>
      </ConfigProvider>
    </TolgeeProvider>
  )
}
