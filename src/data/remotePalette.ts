import { getSupabase } from '@ui-lib/external/auth'
import webConfig from './webConfig'
import type { ColorConfiguration } from '@yelbolt/engine-ui-color-palette'
import type { SharedPaletteData } from './bridge/creations/createPaletteFromLink'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RemotePaletteRow = any

export type RemoteFetchResult =
  | { status: 'allowed'; row: RemotePaletteRow }
  | { status: 'blocked' }
  | { status: 'not-found' }

export const fetchRemotePalette = async (
  id: string,
  currentUserId: string
): Promise<RemoteFetchResult> => {
  const supabase = getSupabase()
  if (!supabase) return { status: 'not-found' }

  const { data, error } = await supabase
    .from(webConfig.dbs.palettesDbViewName)
    .select('*')
    .eq('palette_id', id)

  if (error || !data || data.length === 0) return { status: 'not-found' }

  const row = data[0]

  if (row.is_shared === true) return { status: 'allowed', row }

  const isOwner = Boolean(currentUserId) && row.creator_id === currentUserId
  if (isOwner) return { status: 'allowed', row }

  return { status: 'blocked' }
}

export const fetchSharedPalette = async (
  id: string
): Promise<SharedPaletteData | null> => {
  const result = await fetchRemotePalette(id, '')
  return result.status === 'allowed' ? mapRemoteRow(result.row) : null
}

export const mapRemoteRow = (remote: RemotePaletteRow): SharedPaletteData => ({
  base: {
    name: remote.name,
    description: remote.description,
    preset: remote.preset,
    shift: remote.shift,
    areSourceColorsLocked: remote.are_source_colors_locked,
    colors: remote.colors as Array<ColorConfiguration>,
    colorSpace: remote.color_space,
    algorithmVersion: remote.algorithm_version,
  },
  themes: remote.themes,
  meta: {
    id: remote.palette_id,
    dates: {
      createdAt: remote.created_at,
      updatedAt: remote.updated_at,
      publishedAt: remote.published_at,
      openedAt: '',
    },
    publicationStatus: {
      isPublished: true,
      isShared: remote.is_shared,
    },
    creatorIdentity: {
      creatorFullName: remote.creator_full_name,
      creatorAvatar: remote.creator_avatar_url,
      creatorId: remote.creator_id,
    },
  },
})
