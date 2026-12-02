import type { IconList } from '@unoff/ui'
import { useLocation } from 'preact-iso'
import { useEffect, useState } from 'preact/hooks'
import { Bar, Button, layouts, Tabs } from '@unoff/ui'
import { getPricingPlans } from '@ui-lib/utils/pricingPlans'
import { Shortcuts } from '@ui-lib/ui/modules'
import { WithConfig, WithTranslation } from '@ui-lib/ui/components'
import { $offers, getFeaturedOffer } from '@ui-lib/stores/offers'
import { useTranslate } from '@tolgee/react'
import { useStore } from '@nanostores/preact'
import webConfig from '../data/webConfig'
import { useAppState } from '../data/AppStateContext'

/* eslint-disable @typescript-eslint/no-explicit-any -- HOC wrappers erase the wrapped component's prop types */
const WrappedShortcuts = WithConfig(
  WithTranslation(Shortcuts as any) as any
) as any
/* eslint-enable @typescript-eslint/no-explicit-any */

export function Sidebar() {
  const { path, route } = useLocation()
  const { state, setState, signIn, signOut, managePaletteRef } = useAppState()
  const isCompact = state.isMobile
  const { t } = useTranslate()
  const offers = useStore($offers)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const nextBoundary = offers
      .flatMap((offer) => [offer.startsAt, offer.endsAt])
      .map((date) => (date ? Date.parse(date) : NaN))
      .filter((time) => time > now)
      .sort((a, b) => a - b)[0]
    if (nextBoundary === undefined) return
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.min(nextBoundary - Date.now() + 1000, 2 ** 31 - 1)
    )
    return () => clearTimeout(timer)
  }, [offers, now])

  const offer =
    state.planStatus === 'UNPAID'
      ? getFeaturedOffer(
          offers,
          getPricingPlans(
            state.planStatus,
            webConfig,
            state.service,
            state.editor
          ).map((plan) => plan.productId),
          now
        )
      : undefined
  const tag = offer
    ? `${offer.discountCode ?? offer.eventName} → −${offer.percentOff}%`
    : 'beta'

  const activeTab = path.startsWith('/colors')
    ? '/colors'
    : path === '/' || path.startsWith('/palettes')
      ? '/palettes'
      : path

  const navigateTo = (href: string) =>
    route(
      href === '/colors'
        ? '/colors/gen'
        : href === '/palettes'
          ? '/palettes/local'
          : href
    )

  const NAV_ITEMS: Array<{ path: string; icon: IconList; label: string }> = [
    { path: '/palettes', icon: 'colors', label: t('services.manage') },
    { path: '/colors', icon: 'ai', label: t('services.combine') },
  ]

  return (
    <Bar
      id="main-navigation"
      isVertical
      border={['RIGHT']}
      leftPartSlot={
        <nav
          className="main-navigation__nav"
          aria-label="Services"
        >
          {isCompact ? (
            <div className={layouts['stackbar--medium']}>
              {NAV_ITEMS.map(({ path: href, icon, label }) => (
                <Button
                  key={href}
                  type="icon"
                  icon={icon}
                  state={href === activeTab ? 'selected' : 'default'}
                  helper={{ label }}
                  action={() => navigateTo(href)}
                />
              ))}
            </div>
          ) : (
            <Tabs
              direction="VERTICAL"
              active={activeTab}
              tabs={NAV_ITEMS.map(({ path: href, icon, label }) => ({
                id: href,
                label,
                icon: { type: 'PICTO', name: icon },
                isUpdated: false,
              }))}
              action={(event: Event) => {
                const href = (event.currentTarget as HTMLElement | null)
                  ?.dataset.feature
                if (href) navigateTo(href)
              }}
            />
          )}
        </nav>
      }
      rightPartSlot={
        <div className="main-navigation__shortcuts">
          <WrappedShortcuts
            {...state}
            announcements={{ version: '', status: 'NO_ANNOUNCEMENTS' }}
            orientation="VERTICAL"
            tag={isCompact ? undefined : tag}
            onSignIn={signIn}
            onSignOut={signOut}
            onReOpenAnnouncements={setState}
            onReOpenOnboarding={() => managePaletteRef.current?.onStartTour()}
            onReOpenStore={setState}
            onReOpenAbout={setState}
            onReOpenReport={setState}
            onReOpenPreferences={setState}
            onReOpenLicense={setState}
            onReOpenChat={setState}
            onReOpenFeedback={setState}
            onUpdateConsent={setState}
            onUpdateLanguage={setState}
          />
        </div>
      }
    />
  )
}
