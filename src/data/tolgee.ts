import { initTolgee } from '@ui-lib/external/translation'
import zhHansCN from '@ui-lib/content/translations/zh-Hans-CN.json'
import ptBR from '@ui-lib/content/translations/pt-BR.json'
import koKR from '@ui-lib/content/translations/ko-KR.json'
import jaJP from '@ui-lib/content/translations/ja-JP.json'
import frFR from '@ui-lib/content/translations/fr-FR.json'
import esES from '@ui-lib/content/translations/es-ES.json'
import enUS from '@ui-lib/content/translations/en-US.json'

let tolgee: ReturnType<typeof initTolgee> | undefined

export const getTolgee = () =>
  (tolgee ??= initTolgee(
    import.meta.env.VITE_TOLGEE_URL ?? '',
    import.meta.env.VITE_TOLGEE_API_KEY ?? '',
    'en-US',
    {
      'en-US': enUS,
      'fr-FR': frFR,
      'pt-BR': ptBR,
      'zh-Hans-CN': zhHansCN,
      'es-ES': esES,
      'ja-JP': jaJP,
      'ko-KR': koKR,
    }
  ))

