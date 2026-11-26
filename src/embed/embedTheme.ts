import { useEffect } from 'preact/hooks'
import { $userTheme } from '@ui-lib/stores'
import type { UserTheme } from '@ui-lib/types'

const USER_THEMES: UserTheme[] = ['light', 'dark', 'system']
const SET_THEME_MESSAGE = 'UICP_SET_THEME'

const isUserTheme = (value: unknown): value is UserTheme =>
  USER_THEMES.includes(value as UserTheme)

export const useEmbedTheme = (search: string) => {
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
