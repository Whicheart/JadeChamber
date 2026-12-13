import { buildImageUrl } from './imageUrl'

/** 后端 icon 可能已带资源名前缀，缺失时按目录约定补全。 */
function withPrefix(icon: string, prefix: string): string {
  return icon.startsWith('UI_') ? icon : `${prefix}${icon}`
}

/** 角色头像 URL。 */
export function getCharacterIcon(icon?: string): string | undefined {
  if (!icon) return undefined

  return buildImageUrl('UI_AvatarIcon', withPrefix(icon, 'UI_AvatarIcon_'))
}

/** 面板武器图标 URL。 */
export function getPanelWeaponIcon(icon?: string): string | undefined {
  if (!icon) return undefined

  return buildImageUrl('UI_EquipIcon', withPrefix(icon, 'UI_EquipIcon_'))
}

/** 圣遗物图标 URL。 */
export function getArtifactIcon(icon?: string): string | undefined {
  if (!icon) return undefined

  return buildImageUrl('UI_RelicIcon', withPrefix(icon, 'UI_RelicIcon_'))
}
