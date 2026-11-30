import rawProfile from '../../profile.json'

export type SocialPlatform =
  | 'instagram'
  | 'github'
  | 'x'
  | 'youtube'
  | 'threads'
  | 'linkedin'
  | 'tiktok'
  | 'discord'
  | 'spotify'
  | 'notion'
  | 'figma'
  | 'velog'
  | 'tistory'
  | 'naverblog'
  | 'kakao'
  | 'telegram'
  | 'medium'
  | 'dribbble'
  | 'behance'
  | 'twitch'
  | 'mail'

export interface LinkItem {
  label: string
  labelEn?: string
  url: string
  enabled?: boolean
  order?: number
}

export interface SocialItem {
  platform: SocialPlatform
  label: string
  url: string
  enabled?: boolean
  order?: number
}

export interface ProfileConfig {
  name: string
  nameEn?: string
  role?: string
  roleEn?: string
  bio: string
  bioEn?: string
  location?: string
  timezone?: string
  email?: string
  avatarUrl?: string
  links: LinkItem[]
  socials: SocialItem[]
}

export function getVisibleSorted<T extends { enabled?: boolean; order?: number }>(
  items: T[],
): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.enabled !== false)
    .sort((a, b) => {
      const orderA = a.item.order ?? Number.MAX_SAFE_INTEGER
      const orderB = b.item.order ?? Number.MAX_SAFE_INTEGER
      if (orderA !== orderB) return orderA - orderB
      return a.index - b.index
    })
    .map(({ item }) => item)
}

export const profileConfig = rawProfile as ProfileConfig
