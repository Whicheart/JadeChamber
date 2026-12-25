import { buildImageUrl } from './imageUrl'
import { NAME_CARD_DATA } from './nameCardData'
import { PROFILE_PICTURE_ICONS } from './profilePictureData'

const ENKA_IMAGE_BASE_URL = 'https://enka.network/ui/'

/** 后端图标名可能已带资源名前缀，缺失时按目录约定补全。 */
function withPrefix(iconName: string, prefix: string): string {
  return iconName.startsWith('UI_') ? iconName : `${prefix}${iconName}`
}

/** 角色头像 URL。 */
export function getCharacterIcon(iconName?: string | null): string | undefined {
  if (!iconName) return undefined

  return buildImageUrl('UI_AvatarIcon', withPrefix(iconName, 'UI_AvatarIcon_'))
}

/** 面板武器图标 URL。 */
export function getPanelWeaponIcon(iconName?: string | null): string | undefined {
  if (!iconName) return undefined

  return buildImageUrl('UI_EquipIcon', withPrefix(iconName, 'UI_EquipIcon_'))
}

/** 圣遗物图标 URL。 */
export function getArtifactIcon(iconName?: string | null): string | undefined {
  if (!iconName) return undefined

  return buildImageUrl('UI_RelicIcon', withPrefix(iconName, 'UI_RelicIcon_'))
}

/** 角色圆形头像 URL；支持普通头像名与衣装卡片名。 */
export function getCharacterCircleIcon(iconName?: string | null): string | undefined {
  if (!iconName) return undefined

  let name = withPrefix(iconName, 'UI_AvatarIcon_')
  if (name.endsWith('_Card')) {
    name = `${name.slice(0, -5)}_Circle`
  } else if (!name.endsWith('_Circle')) {
    name = `${name}_Circle`
  }

  return buildImageUrl('UI_AvatarIcon', name)
}

/** 数据源头像 ID 对应的本地圆形头像 URL。 */
export function getProfilePictureIcon(id?: number | null): string | undefined {
  if (typeof id !== 'number' || !Number.isFinite(id)) return undefined

  const iconName = PROFILE_PICTURE_ICONS[Math.trunc(id)]
  return iconName ? buildImageUrl('UI_AvatarIcon', iconName) : undefined
}

/** 名片 ID 对应的名称与图片 URL。 */
export function getNameCardInfo(
  id?: number | null,
): { name: string; imageUrl?: string } | undefined {
  if (typeof id !== 'number' || !Number.isFinite(id)) return undefined

  const card = NAME_CARD_DATA[Math.trunc(id)]
  if (!card) return { name: '未收录名片' }

  return {
    name: card.name || '未收录名片',
    imageUrl: card.icon ? `${ENKA_IMAGE_BASE_URL}${card.icon}` : undefined,
  }
}
