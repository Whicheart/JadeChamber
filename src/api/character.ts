import { fetchAuthData } from './http'
import type { CharacterBrief, CharacterListResponse, CharacterPanelResponse } from '../types'

/** 获取指定 UID 的展示柜角色列表。依据 GET /api/account/uids/{uid}/characters。 */
export async function getCharacters(token: string, uid: number): Promise<CharacterBrief[]> {
  const result = await fetchAuthData<CharacterListResponse>(
    token,
    `/account/uids/${uid}/characters`,
    '获取角色列表失败',
  )

  return result.characters ?? []
}

/** 获取指定 UID 展示柜中指定角色的面板。依据 GET /api/account/uids/{uid}/characters/{avatarId}。 */
export function getCharacterPanel(
  token: string,
  uid: number,
  avatarId: number,
): Promise<CharacterPanelResponse> {
  return fetchAuthData<CharacterPanelResponse>(
    token,
    `/account/uids/${uid}/characters/${avatarId}`,
    '获取角色面板失败',
  )
}
