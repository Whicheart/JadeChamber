import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'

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

type UnauthorizedHandler = (token: string) => void

let unauthorizedHandler: UnauthorizedHandler | null = null

/** 注册设备会话失效处理，传入本次请求使用的设备令牌。 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler
}

function serverMessage(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null) return undefined

  const message = (data as { msg?: unknown }).msg
  return typeof message === 'string' && message.trim() ? message : undefined
}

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
    const fallback = target
      ? `请求失败（${target}）：${error.message}`
      : `请求失败：${error.message}`
    const message = serverMessage(error.response?.data) ?? fallback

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

interface ApiRequestOptions {
  method: 'get' | 'post' | 'delete' | 'patch'
  path: string
  errorMessage: string
  token?: string
  body?: unknown
  params?: Record<string, string>
}

async function requestApi<T>(options: ApiRequestOptions): Promise<T | null> {
  const config: AxiosRequestConfig = {
    method: options.method,
    url: options.path,
    data: options.body,
    params: options.params,
  }

  if (options.token) {
    config.headers = { Authorization: `Bearer ${options.token}` }
  }

  try {
    const { data } = await http.request<ApiResult<T>>(config)

    if (data.code !== 200) {
      throw new ApiError(data.msg ?? options.errorMessage, {
        status: data.code,
        method: options.method.toUpperCase(),
        url: options.path,
      })
    }

    return data.data ?? null
  } catch (error) {
    if (options.token && error instanceof ApiError && error.status === 401) {
      unauthorizedHandler?.(options.token)
    }

    throw error
  }
}

/** 公开接口发送 POST 并返回 data 对象。 */
export async function postPublicData<T>(
  path: string,
  body: unknown,
  errorMessage: string,
): Promise<T> {
  const result = await requestApi<T>({ method: 'post', path, body, errorMessage })

  if (result === null) {
    throw new ApiError(errorMessage, { status: 500, method: 'POST', url: path })
  }

  return result
}

/** 携带设备会话令牌的 GET 请求，返回 data 对象。 */
export async function fetchAuthData<T>(
  token: string,
  path: string,
  errorMessage: string,
  params?: Record<string, string>,
): Promise<T> {
  const result = await requestApi<T>({ method: 'get', token, path, params, errorMessage })

  if (result === null) {
    throw new ApiError(errorMessage, { status: 500, method: 'GET', url: path })
  }

  return result
}

/** 携带设备会话令牌的写请求，返回 data（无业务数据时为 null）。 */
export function sendAuthData<T>(
  method: 'post' | 'delete' | 'patch',
  token: string,
  path: string,
  body: unknown,
  errorMessage: string,
): Promise<T | null> {
  return requestApi<T>({ method, token, path, body, errorMessage })
}
