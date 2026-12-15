import type { Product, ProductInput } from '../types/product'

const TOKEN_KEY = 'uj_admin_token'

function looksLikeAdminToken(token: string | null | undefined) {
  if (!token) return false
  // Signed tokens are payload.signature (base64url.base64url)
  return token.includes('.') && token.split('.').length === 2
}

export function getAdminToken() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!looksLikeAdminToken(token)) {
    localStorage.removeItem(TOKEN_KEY)
    return null
  }
  return token
}

export function setAdminToken(token: string | null) {
  if (!token) {
    localStorage.removeItem(TOKEN_KEY)
    return
  }
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAdminSession() {
  localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(path: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(options.headers || {})
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (auth) {
    const token = getAdminToken()
    if (!token) {
      clearAdminSession()
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/admin/login')) {
        window.location.assign('/admin/login')
      }
      throw new Error('Unauthorized')
    }
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(path, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401) {
      clearAdminSession()
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/admin/login')) {
        window.location.assign('/admin/login')
      }
    }
    throw new Error(data.error || 'Request failed')
  }
  return data as T
}

export function mediaUrl(path: string) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path
  }
  return path
}

export const api = {
  login(password: string) {
    return request<{ token: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    })
  },
  logout() {
    return request<{ ok: boolean }>(
      '/api/admin/logout',
      { method: 'POST', body: JSON.stringify({}) },
      true,
    )
  },
  listProducts(params?: { category?: string; all?: boolean }) {
    const search = new URLSearchParams()
    if (params?.category) search.set('category', params.category)
    if (params?.all) search.set('all', '1')
    const qs = search.toString()
    return request<Product[]>(`/api/products${qs ? `?${qs}` : ''}`)
  },
  getProduct(id: string | number, all = false) {
    return request<Product>(`/api/products/${id}${all ? '?all=1' : ''}`)
  },
  createProduct(input: ProductInput) {
    return request<Product>(
      '/api/products',
      { method: 'POST', body: JSON.stringify(input) },
      true,
    )
  },
  updateProduct(id: number, input: ProductInput) {
    return request<Product>(
      `/api/products/${id}`,
      { method: 'PUT', body: JSON.stringify(input) },
      true,
    )
  },
  deleteProduct(id: number) {
    return request<{ ok: boolean }>(`/api/products/${id}`, { method: 'DELETE' }, true)
  },
  uploadImages(files: FileList | File[]) {
    const form = new FormData()
    Array.from(files).forEach((file) => form.append('images', file))
    return request<{ urls: string[] }>('/api/upload', { method: 'POST', body: form }, true)
  },
}
