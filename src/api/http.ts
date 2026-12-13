import axios from 'axios'

import type { ApiResult } from '../types'

const REQUEST_TIMEOUT_MS = 15_000

/**
 * 统一的请求错误，保留 HTTP 状态、请求方法、URL 与原始错误，便于排查。
 */
export class ApiError extends Error {
  readonly status: number | undefined
  readonly method: string | undefined
  readonly url: string | undefined
  readonly originalError: unknown

  constructor(
    message: string,
    options: {
      status?: number
      method?: string
      url?: string
      originalError?: unknown
    } = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status
    this.method = options.method
    this.url = options.url
    this.originalError = options.originalError
  }
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error)
    }

    const status = error.response?.status
    const method = error.config?.method?.toUpperCase()
    const url = error.config?.url
    const target = [status, method, url].filter((part) => part !== undefined).join(' ')
    const message = target
      ? `请求失败（${target}）：${error.message}`
      : `请求失败：${error.message}`

    return Promise.reject(new ApiError(message, { status, method, url, originalError: error }))
  },
)

/** 请求列表接口：统一校验业务码，返回 data 数组（缺失时为空数组）。 */
export async function fetchList<T>(
  path: string,
  query: Record<string, string>,
  errorMessage: string,
): Promise<T[]> {
  const { data } = await http.get<ApiResult<T[]>>(path, { params: query })

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? errorMessage, {
      status: data.code,
      method: 'GET',
      url: path,
    })
  }

  return data.data ?? []
}

let csrfToken: string | null = null

/** 记录或清除写操作使用的 CSRF 令牌。 */
export function setCsrfToken(token: string | null): void {
  csrfToken = token
}

/** 请求单个对象：统一校验业务码，返回 data。 */
export async function fetchData<T>(path: string, errorMessage: string): Promise<T> {
  const { data } = await http.get<ApiResult<T>>(path)

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? errorMessage, {
      status: data.code,
      method: 'GET',
      url: path,
    })
  }

  if (data.data === undefined || data.data === null) {
    throw new ApiError(errorMessage, { status: data.code, method: 'GET', url: path })
  }

  return data.data
}

/** 发送写请求：自动携带 CSRF 令牌，统一校验业务码。 */
export async function mutate<T>(
  method: 'post' | 'patch' | 'delete',
  path: string,
  body: unknown,
  errorMessage: string,
): Promise<T> {
  const headers: Record<string, string> = {}

  if (csrfToken) headers['X-CSRF-TOKEN'] = csrfToken

  const { data } = await http.request<ApiResult<T>>({ method, url: path, data: body, headers })

  if (data.code !== 200) {
    throw new ApiError(data.msg ?? errorMessage, {
      status: data.code,
      method: method.toUpperCase(),
      url: path,
    })
  }

  return data.data as T
}
