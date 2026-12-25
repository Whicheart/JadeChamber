import { describe, expect, it } from 'vitest'

import {
  getCharacterCircleIcon,
  getNameCardInfo,
  getProfilePictureIcon,
} from '../utils/accountImage'

describe('accountImage', () => {
  it('builds circular avatar URLs from avatar or costume card names', () => {
    expect(getCharacterCircleIcon('UI_AvatarIcon_Ambor')).toBe(
      '/images/UI_AvatarIcon/UI_AvatarIcon_Ambor_Circle.webp',
    )
    expect(getCharacterCircleIcon('UI_AvatarIcon_AmborCostumeWic_Card')).toContain(
      'UI_AvatarIcon_AmborCostumeWic_Circle.webp',
    )
    expect(getCharacterCircleIcon(null)).toBeUndefined()
  })

  it('resolves profile picture ids to local avatar icons', () => {
    expect(getProfilePictureIcon(100)).toContain('UI_AvatarIcon_Ambor_Circle.webp')
    expect(getProfilePictureIcon(999999)).toBeUndefined()
    expect(getProfilePictureIcon(null)).toBeUndefined()
  })

  it('resolves name card ids to names and image URLs', () => {
    expect(getNameCardInfo(210001)).toEqual({
      name: '原神·印象',
      imageUrl: 'https://enka.network/ui/UI_NameCardPic_0_P.jpg',
    })
    expect(getNameCardInfo(999999)).toEqual({ name: '未收录名片' })
    expect(getNameCardInfo(undefined)).toBeUndefined()
  })
})
