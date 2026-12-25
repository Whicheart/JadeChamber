import { ApiError, fetchList, http } from './index'
import type {
  ApiResult,
  AvatarBaseInfoResponse,
  AvatarBrief,
  AvatarConstellationResponse,
  AvatarListParams,
  AvatarOutfitResponse,
  AvatarSkillResponse,
  AvatarStoryResponse,
  AvatarVoiceResponse,
  Battle,
  Constellation,
  Daily,
  Story,
} from '../types'

const AVATAR_LIST_PATH = '/avatar/list'
const AVATAR_DETAIL_PATH = '/avatar'

/** 将查询参数转换为接口实际接收的字符串形式（数组以逗号分隔）。 */
function toQueryParams(params: AvatarListParams): Record<string, string> {
  const query: Record<string, string> = {}

  if (params.name) query.name = params.name
  if (params.elements?.length) query.elements = params.elements.join(',')
  if (params.weaponTypes?.length) query.weaponTypes = params.weaponTypes.join(',')
  if (params.qualityTypes?.length) query.qualityTypes = params.qualityTypes.join(',')

  return query
}

/**
 * 获取角色列表。
 * 依据 GET /avatar/list：name 包含匹配；elements、weaponTypes、qualityTypes
 * 为组内 OR、组间 AND；接口不分页，一次返回全部。
 */
export async function getAvatarList(params: AvatarListParams = {}): Promise<AvatarBrief[]> {
  return fetchList<AvatarBrief>(AVATAR_LIST_PATH, toQueryParams(params), '获取角色列表失败')
}

/** 获取角色衣装信息。依据 GET /avatar/{id}/outfits。 */
export async function getAvatarOutfits(id: number): Promise<AvatarOutfitResponse> {
  const url = `${AVATAR_DETAIL_PATH}/${id}/outfits`
  const { data } = await http.get<ApiResult<AvatarOutfitResponse>>(url)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? '获取角色衣装失败', {
      status: data.code,
      method: 'GET',
      url,
    })
  }

  if (!data.data) {
    throw new ApiError('角色衣装不存在', { status: data.code, method: 'GET', url })
  }

  return data.data
}

/** 获取角色基础信息。依据 GET /avatar/{id}/base-info。 */
export async function getAvatarBaseInfo(id: number): Promise<AvatarBaseInfoResponse> {
  const url = `${AVATAR_DETAIL_PATH}/${id}/base-info`
  const { data } = await http.get<ApiResult<AvatarBaseInfoResponse>>(url)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? '获取角色详情失败', {
      status: data.code,
      method: 'GET',
      url,
    })
  }

  if (!data.data) {
    throw new ApiError('角色不存在', { status: data.code, method: 'GET', url })
  }

  return data.data
}

/** 获取角色技能。依据 GET /avatar/{id}/skills。 */
export async function getAvatarSkills(id: number): Promise<AvatarSkillResponse> {
  const url = `${AVATAR_DETAIL_PATH}/${id}/skills`
  const { data } = await http.get<ApiResult<AvatarSkillResponse>>(url)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? '获取角色技能失败', {
      status: data.code,
      method: 'GET',
      url,
    })
  }

  if (!data.data) {
    throw new ApiError('角色技能不存在', { status: data.code, method: 'GET', url })
  }

  return data.data
}

/** 获取角色命之座。依据 GET /avatar/{id}/constellations。 */
export async function getAvatarConstellations(id: number): Promise<Constellation[]> {
  const url = `${AVATAR_DETAIL_PATH}/${id}/constellations`
  const { data } = await http.get<ApiResult<AvatarConstellationResponse>>(url)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? '获取角色命之座失败', {
      status: data.code,
      method: 'GET',
      url,
    })
  }

  if (!data.data) {
    throw new ApiError('角色命之座不存在', { status: data.code, method: 'GET', url })
  }

  return data.data.constellations ?? []
}

/** 获取角色故事。依据 GET /avatar/{id}/stories。 */
export async function getAvatarStories(id: number): Promise<Story[]> {
  const url = `${AVATAR_DETAIL_PATH}/${id}/stories`
  const { data } = await http.get<ApiResult<AvatarStoryResponse>>(url)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? '获取角色故事失败', {
      status: data.code,
      method: 'GET',
      url,
    })
  }

  if (!data.data) {
    throw new ApiError('角色故事不存在', { status: data.code, method: 'GET', url })
  }

  return data.data.stories ?? []
}

/** 获取角色语音。依据 GET /avatar/{id}/voices。 */
export async function getAvatarVoices(
  id: number,
): Promise<{ dailies: Daily[]; battles: Battle[] }> {
  const url = `${AVATAR_DETAIL_PATH}/${id}/voices`
  const { data } = await http.get<ApiResult<AvatarVoiceResponse>>(url)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? '获取角色语音失败', {
      status: data.code,
      method: 'GET',
      url,
    })
  }

  if (!data.data) {
    throw new ApiError('角色语音不存在', { status: data.code, method: 'GET', url })
  }

  return {
    dailies: data.data.dailies ?? [],
    battles: data.data.battles ?? [],
  }
}
