import { Router, Route, LocationProvider, useLocation } from 'preact-iso'
import { useEffect } from 'preact/hooks'
import { lazy, Suspense } from 'preact/compat'
import { ConfigProvider } from '@ui-lib/config'
import { ThemeProvider } from '@ui-lib/config'
import { TolgeeProvider } from '@tolgee/react'
import { AppLayout } from './ui/AppLayout'
import { isEmbedPath } from './frameAncestors'
import webConfig from './data/webConfig'
import { getTolgee } from './data/tolgee'
import { WebBridgeProvider } from './data/bridge/WebBridgeProvider'
import { AppStateProvider } from './data/AppStateContext'
import type { ComponentType } from 'preact'

function lazyRoute<T extends Record<string, unknown>>(
  factory: () => Promise<{ default: ComponentType<T> }>
): ComponentType<T> {
  const Lazy = lazy(factory)
  function LazyRoute(props: T) {
    return (
      <Suspense fallback={null}>
        <Lazy {...props} />
      </Suspense>
    )
  }
  return LazyRoute
}

const EmbedApp = lazyRoute<{ url: string }>(() => import('./embed/EmbedApp'))
const ManagePage = lazyRoute(() => import('./pages/manage'))
const CombinePage = lazyRoute(() => import('./pages/combine'))
const StartPage = lazyRoute(() => import('./pages/start'))

function redirectTo(target: string) {
  return function Redirect() {
    const { route } = useLocation()

    useEffect(() => {
      route(target, true)
    }, [route])

    return null
  }
}

const DefaultRedirect = redirectTo('/palettes/local')
const GenRedirect = redirectTo('/colors/gen')
const ExtractRedirect = redirectTo('/colors/extract')
const WheelRedirect = redirectTo('/colors/wheel')
const ExploreRedirect = redirectTo('/colors/explore')

const resolveUrl = (url?: string): string =>
  url ??
  (typeof window !== 'undefined'
    ? window.location.pathname + window.location.search
    : '/')

export function App({ url }: { url?: string }) {
  const currentUrl = resolveUrl(url)

  if (isEmbedPath(currentUrl.split(/[?#]/)[0]))
    return <EmbedApp url={currentUrl} />

  return (
    <TolgeeProvider
      tolgee={getTolgee()}
      fallback="..."
    >
      <WebBridgeProvider>
        <ConfigProvider
          limits={webConfig.limits}
          env={webConfig.env}
          plan={webConfig.plan}
          dbs={webConfig.dbs}
          urls={webConfig.urls}
          versions={webConfig.versions}
          features={webConfig.features}
          lang={webConfig.lang}
        >
          <ThemeProvider
            theme={webConfig.env.ui}
            mode={webConfig.env.colorMode}
          >
            <AppStateProvider>
              <LocationProvider {...({ url } as { url?: string })}>
                <AppLayout>
                  <Router>
                    <Route
                      path="/"
                      component={DefaultRedirect}
                    />
                    <Route
                      path="/palettes/:segment?"
                      component={ManagePage}
                    />
                    <Route
                      path="/colors/:context?"
                      component={CombinePage}
                    />
                    <Route
                      path="/gen"
                      component={GenRedirect}
                    />
                    <Route
                      path="/extract"
                      component={ExtractRedirect}
                    />
                    <Route
                      path="/wheel"
                      component={WheelRedirect}
                    />
                    <Route
                      path="/explore"
                      component={ExploreRedirect}
                    />
                    <Route
                      path="/start"
                      component={StartPage}
                    />
                    <Route
                      default
                      component={DefaultRedirect}
                    />
                  </Router>
                </AppLayout>
              </LocationProvider>
            </AppStateProvider>
          </ThemeProvider>
        </ConfigProvider>
      </WebBridgeProvider>
    </TolgeeProvider>
  )
}
