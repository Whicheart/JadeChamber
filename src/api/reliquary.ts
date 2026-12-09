import { ApiError, fetchList, http } from './index'
import type {
  ApiResult,
  RankLevel,
  RelicSetBrief,
  ReliquaryBaseInfoResponse,
  ReliquaryListParams,
  ReliquaryPropRankResponse,
} from '../types'

const RELIQUARY_LIST_PATH = '/reliquary/list'
const RELIQUARY_DETAIL_PATH = '/reliquary'

/** 将查询参数转换为接口实际接收的字符串形式（数组以逗号分隔）。 */
function toQueryParams(params: ReliquaryListParams): Record<string, string> {
  const query: Record<string, string> = {}

  if (params.name) query.name = params.name
  if (params.ranks?.length) query.ranks = params.ranks.join(',')

  return query
}

/**
 * 获取圣遗物套装列表。
 * 依据 GET /reliquary/list：name 为包含匹配；ranks 为组内 OR；
 * 接口不分页，一次返回全部。
 */
export async function getReliquaryList(params: ReliquaryListParams = {}): Promise<RelicSetBrief[]> {
  return fetchList<RelicSetBrief>(RELIQUARY_LIST_PATH, toQueryParams(params), '获取圣遗物列表失败')
}

/** 获取圣遗物套装基础信息。依据 GET /reliquary/{id}/base-info。 */
export async function getReliquaryBaseInfo(id: number): Promise<ReliquaryBaseInfoResponse> {
  const url = `${RELIQUARY_DETAIL_PATH}/${id}/base-info`
  const { data } = await http.get<ApiResult<ReliquaryBaseInfoResponse>>(url)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? '获取圣遗物详情失败', {
      status: data.code,
      method: 'GET',
      url,
    })
  }

  if (!data.data) {
    throw new ApiError('圣遗物不存在', { status: data.code, method: 'GET', url })
  }

  return data.data
}

/** 获取圣遗物词条档位。依据 GET /reliquary/prop-rank。 */
export async function getReliquaryPropRank(): Promise<RankLevel[]> {
  const url = `${RELIQUARY_DETAIL_PATH}/prop-rank`
  const { data } = await http.get<ApiResult<ReliquaryPropRankResponse>>(url)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? '获取词条档位失败', {
      status: data.code,
      method: 'GET',
      url,
    })
  }

  return data.data?.rankLevels ?? []
}
