import { fetchAuthData, sendAuthData } from './http'
import type { ArtifactBackpackQuery, BackpackArtifactListResponse } from '../types'

function toQueryParams(filters: ArtifactBackpackQuery): Record<string, string> {
  const query: Record<string, string> = {}

  if (filters.setIds?.length) query.setIds = filters.setIds.join(',')
  if (filters.ranks?.length) query.ranks = filters.ranks.join(',')
  if (filters.equipTypes?.length) query.equipTypes = filters.equipTypes.join(',')

  return query
}

/** 获取指定 UID 的圣遗物背包。依据 GET /api/account/uids/{uid}/artifacts。 */
export function getArtifactBackpack(
  token: string,
  uid: number,
  filters: ArtifactBackpackQuery = {},
): Promise<BackpackArtifactListResponse> {
  return fetchAuthData<BackpackArtifactListResponse>(
    token,
    `/account/uids/${uid}/artifacts`,
    '获取圣遗物背包失败',
    toQueryParams(filters),
  )
}

/** 删除指定 UID 背包中的一件圣遗物。依据 DELETE /api/account/uids/{uid}/artifacts/{id}。 */
export async function deleteArtifact(token: string, uid: number, id: string): Promise<void> {
  await sendAuthData<void>(
    'delete',
    token,
    `/account/uids/${uid}/artifacts/${encodeURIComponent(id)}`,
    undefined,
    '删除圣遗物失败',
  )
}
