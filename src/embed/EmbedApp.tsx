import { ConfigProvider, ThemeProvider } from '@ui-lib/config'
import { TolgeeProvider } from '@tolgee/react'
import { getTolgee } from '../data/tolgee'
import '@ui-lib/ui/stylesheets/app.css'
import '../ui/themeTokens'
import { useEmbedTheme } from './embedTheme'
import EmbedPalette from './EmbedPalette'
import embedConfig from './embedConfig'

interface EmbedAppProps {
  url: string
}

function EmbedTheme({ url }: EmbedAppProps) {
  useEmbedTheme(url.split('#')[0].split('?')[1] ?? '')
  return null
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
          <EmbedTheme url={url} />
          <EmbedPalette url={url} />
        </ThemeProvider>
      </ConfigProvider>
    </TolgeeProvider>
  )
}
