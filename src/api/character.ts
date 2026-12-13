import { fetchData } from './index'
import type { CharacterBrief, CharacterListResponse, CharacterPanelResponse } from '../types'

const BINDINGS_PATH = '/me/bindings'

/** 获取展示柜角色列表。依据 GET /me/bindings/{bindingId}/characters。 */
export async function getCharacters(bindingId: string): Promise<CharacterBrief[]> {
  const result = await fetchData<CharacterListResponse>(
    `${BINDINGS_PATH}/${bindingId}/characters`,
    '获取角色列表失败',
  )

  return result.avatars ?? []
}

/** 获取角色面板。依据 GET /me/bindings/{bindingId}/characters/{avatarId}。 */
export function getCharacterPanel(
  bindingId: string,
  avatarId: number,
): Promise<CharacterPanelResponse> {
  return fetchData<CharacterPanelResponse>(
    `${BINDINGS_PATH}/${bindingId}/characters/${avatarId}`,
    '获取角色面板失败',
  )
}
