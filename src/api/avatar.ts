import { ApiError, fetchList, http } from './index'
import type {
  ApiResult,
  AvatarBaseInfoResponse,
  AvatarBrief,
  AvatarListParams,
  AvatarSkillResponse,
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
