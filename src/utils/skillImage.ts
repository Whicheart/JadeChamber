import { buildImageUrl } from './imageUrl'

/** 技能图标：UI_Talent_* 位于 UI_Talent 目录，其余位于 Skill 目录。 */
export function getSkillIcon(iconName?: string): string | undefined {
  if (!iconName) return undefined

  const directory = iconName.startsWith('UI_Talent_') ? 'UI_Talent' : 'Skill'

  return buildImageUrl(directory, iconName)
}
