import { fetchData } from './index'
import type { ArtifactBackpackResponse } from '../types'

/** 获取圣遗物背包。依据 GET /me/bindings/{bindingId}/artifacts。 */
export function getArtifactBackpack(bindingId: string): Promise<ArtifactBackpackResponse> {
  return fetchData<ArtifactBackpackResponse>(
    `/me/bindings/${bindingId}/artifacts`,
    '获取圣遗物背包失败',
  )
}
