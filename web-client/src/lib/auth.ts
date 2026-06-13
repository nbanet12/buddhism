import { apiUrl } from './apiBase';

function summarizeHttpError(status: number, raw: string, path: string): string {
  const trimmed = raw.trim();
  let fromJson = '';
  if (trimmed.startsWith('{')) {
    try {
      const j = JSON.parse(trimmed) as { message?: string; error?: string; error_description?: string };
      if (typeof j.error_description === 'string' && j.error_description) fromJson = j.error_description;
      else if (typeof j.message === 'string' && j.message) fromJson = j.message;
      else if (typeof j.error === 'string' && j.error) fromJson = j.error;
    } catch {
      /* ignore */
    }
  }
  const nonHtml = trimmed.startsWith('<') ? '' : trimmed;
  let msg = fromJson || nonHtml || `HTTP ${status}`;

  if (status === 400 && fromJson) {
    msg = fromJson;
  }

  if (status === 401) {
    if (path.includes('/api/admin/')) {
      msg =
        fromJson && !/^Unauthorized$/i.test(fromJson)
          ? fromJson
          : '인증이 필요합니다. 로그인이 만료되었거나 Authorization 헤더가 서버까지 전달되지 않았을 수 있습니다. 다시 로그인해 주세요.';
    } else if (/이메일 또는 비밀번호가 올바르지 않습니다/.test(fromJson) || /invalid email or password/i.test(fromJson)) {
      msg = '이메일 또는 비밀번호가 올바르지 않습니다.';
    } else if (fromJson && !/^Unauthorized$/i.test(fromJson)) {
      msg = fromJson;
    } else {
      msg =
        '로그인에 실패했습니다. 이메일·비밀번호를 확인하고, Supabase에서 이메일 인증·비밀번호 정책(최소 길이 등)을 확인하세요.';
    }
  }

  if (status === 403) {
    if (path.includes('/admin/login')) {
      msg =
        '관리자 권한이 없습니다. 환경 변수 ADMIN_EMAILS, DB의 ADMIN 역할, 시드 이메일(admin@interactive.local)을 확인하세요.';
    } else {
      msg = fromJson || '이 작업을 할 권한이 없습니다.';
    }
  }

  return msg;
}

const TOKEN = 'interactive.accessToken';
const REFRESH = 'interactive.refreshToken';
const ROLE = 'interactive.authRole';
const EMAIL = 'interactive.authEmail';

export type LoginResponse = {
  accessToken: string;
  refreshToken: string | null;
  expiresIn: number;
  tokenType: string;
  user: { id: string; email: string };
  role: string;
};

export const AUTH_CHANGE_EVENT = 'interactive-auth-change';

export function notifyAuthChanged(): void {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function readAuthEmail(): string | null {
  return localStorage.getItem(EMAIL);
}

export function readAuthRole(): string | null {
  return localStorage.getItem(ROLE);
}

/** 서버·로컬 저장 값이 `ADMIN` / `admin` 등일 수 있어 대소문자 무시 */
export function isAdminRole(role: string | null | undefined): boolean {
  return typeof role === 'string' && role.trim().toUpperCase() === 'ADMIN';
}

export function isLoggedIn(): boolean {
  return !!localStorage.getItem(TOKEN);
}

export function saveSession(res: LoginResponse): void {
  localStorage.setItem(TOKEN, res.accessToken);
  if (res.refreshToken) localStorage.setItem(REFRESH, res.refreshToken);
  else localStorage.removeItem(REFRESH);
  localStorage.setItem(ROLE, (res.role ?? 'USER').trim());
  localStorage.setItem(EMAIL, res.user.email);
  notifyAuthChanged();
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN);
  localStorage.removeItem(REFRESH);
  localStorage.removeItem(ROLE);
  localStorage.removeItem(EMAIL);
  notifyAuthChanged();
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json', ...extra };
  const token = readAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function parseJsonResponse<T>(res: Response, path: string): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    throw new Error(summarizeHttpError(res.status, text, path));
  }
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('서버가 빈 본문으로 응답했습니다.');
  }
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new Error(`응답을 JSON으로 읽을 수 없습니다: ${trimmed.slice(0, 200)}`);
  }
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  let serialized: string;
  try {
    serialized = JSON.stringify(body ?? {});
  } catch {
    throw new Error('요청 데이터를 JSON으로 변환할 수 없습니다.');
  }
  if (serialized === undefined) {
    serialized = '{}';
  }

  const res = await fetch(apiUrl(path), {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json; charset=UTF-8' }),
    body: serialized,
  });
  return parseJsonResponse<T>(res, path);
}

export async function putJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json; charset=UTF-8' }),
    body: JSON.stringify(body ?? {}),
  });
  return parseJsonResponse<T>(res, path);
}

export async function deleteJson(path: string): Promise<void> {
  const res = await fetch(apiUrl(path), { method: 'DELETE', headers: authHeaders() });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(summarizeHttpError(res.status, text, path));
  }
}

export async function loginUser(email: string, password: string): Promise<LoginResponse> {
  return postJson<LoginResponse>('/api/auth/login', { email, password });
}

export async function loginAdmin(email: string, password: string): Promise<LoginResponse> {
  return postJson<LoginResponse>('/api/auth/admin/login', { email, password });
}

export async function signUp(
  email: string,
  password: string,
  name?: string,
  marketingConsent?: boolean,
): Promise<Record<string, unknown>> {
  const body: Record<string, unknown> = { email, password };
  if (name) body.name = name;
  if (marketingConsent != null) body.marketingConsent = marketingConsent;
  return postJson<Record<string, unknown>>('/api/auth/signup', body);
}

export function readAccessToken(): string | null {
  return localStorage.getItem(TOKEN);
}

export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path), { method: 'GET', headers: authHeaders() });
  return parseJsonResponse<T>(res, path);
}
