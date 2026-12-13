const envApiUrl = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
  ?.VITE_API_URL;

const defaultApiBaseUrl =
  typeof window !== 'undefined' && window.location.port === '3000'
    ? 'http://localhost:8000/api'
    : '/api';

export const API_BASE_URL = (envApiUrl || defaultApiBaseUrl).replace(/\/$/, '');

export const BACKEND_ORIGIN = API_BASE_URL === '/api' ? '' : API_BASE_URL.replace(/\/api$/, '');

const AUTH_TOKEN_KEY = 'nusaloka_auth_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAuthToken(): void {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/storage/')) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
}

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  const token = getAuthToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (options.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Gagal terhubung ke server backend Nusaloka. Pastikan server sedang berjalan.',
      0,
    );
  }

  const text = await response.text();
  let json: { message?: string; errors?: Record<string, string[]> } | null = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!response.ok) {
    const firstValidationError = json?.errors
      ? Object.values(json.errors).flat()[0]
      : undefined;
    const message =
      firstValidationError ||
      json?.message ||
      `Permintaan gagal dengan status HTTP ${response.status}.`;
    throw new ApiError(message, response.status, json?.errors);
  }

  return (json ?? {}) as T;
}
