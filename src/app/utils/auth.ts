import { API_BASE_URL } from '../config/api'

const ACCESS_TOKEN_KEY = 'accessToken'
const USER_DATA_KEY = 'userData'

// ─── Token storage ────────────────────────────────────────────────────────────
// localStorage so the token survives page refresh and new tabs.
// Short expiry (15 min) limits the exposure window; refresh token is httpOnly.

export const getAccessToken = (): string | null =>
    localStorage.getItem(ACCESS_TOKEN_KEY)

export const setAccessToken = (token: string): void =>
    localStorage.setItem(ACCESS_TOKEN_KEY, token)

export const getUserData = () => {
    const raw = localStorage.getItem(USER_DATA_KEY)
    try { return raw ? JSON.parse(raw) : null } catch { return null }
}

export const setUserData = (user: object): void =>
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(user))

export const isAuthenticated = (): boolean => Boolean(getAccessToken())

// ─── Silent token refresh ─────────────────────────────────────────────────────
export const refreshAccessToken = async (): Promise<string | null> => {
    try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            credentials: 'include', // sends httpOnly refresh-token cookie
        })
        if (!res.ok) return null
        const { accessToken } = await res.json()
        setAccessToken(accessToken)
        return accessToken
    } catch {
        return null
    }
}

// ─── Authenticated fetch (auto-retry on 401) ──────────────────────────────────
export const authenticatedFetch = async (
    url: string,
    options: RequestInit = {}
): Promise<Response> => {
    const makeRequest = (token: string | null) =>
        fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(options.headers as Record<string, string> | undefined),
            },
        })

    let response = await makeRequest(getAccessToken())

    if (response.status === 401) {
        const newToken = await refreshAccessToken()
        if (!newToken) {
            clearSession()
            window.location.href = '/login'
            return response
        }
        response = await makeRequest(newToken)
    }

    return response
}

// ─── Session management ───────────────────────────────────────────────────────
export const clearSession = (): void => {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(USER_DATA_KEY)
}

export const logout = async (): Promise<void> => {
    try {
        await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include', // needed so browser honors Set-Cookie clear
            headers: {
                'Content-Type': 'application/json',
                ...(getAccessToken()
                    ? { Authorization: `Bearer ${getAccessToken()}` }
                    : {}),
            },
        })
    } catch {
        // best-effort — always clear client session regardless
    } finally {
        clearSession()
    }
}
