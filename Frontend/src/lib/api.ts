import type {
  ApiEnvelope,
  AuthResponse,
  InterviewReport,
  ReportSummary,
  TailoredResume,
} from '../types/api';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';

const TOKEN_STORAGE_KEY = 'resumepulse_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

type UnauthorizedListener = () => void;
let onUnauthorized: UnauthorizedListener | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedListener | null) {
  onUnauthorized = handler;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = isFormData
    ? {}
    : { 'Content-Type': 'application/json' };

  const token = getStoredToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...headers,
        ...(options.headers as Record<string, string> | undefined),
      },
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. If it is waking up from sleep, please retry in a few seconds.',
      0
    );
  }

  let payload: Record<string, unknown> | null = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = (await res.json()) as Record<string, unknown>;
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const message =
      (payload?.message as string) ||
      `Request failed with status ${res.status}`;

    if (res.status === 401 && !path.startsWith('/signin') && !path.startsWith('/signup')) {
      setStoredToken(null);
      onUnauthorized?.();
    }
    throw new ApiError(message, res.status, payload);
  }

  return payload as T;
}

/**
 * Normalizes backend tailored resume response so subtle schema variations
 * (e.g. `linkedlin` vs `linkedin`, `instituion` vs `institution`, `bullets` vs `year` in education)
 * render seamlessly in the frontend.
 */
function normalizeTailoredResume(raw: Record<string, unknown>): TailoredResume {
  const str = (val: unknown) => (typeof val === 'string' ? val : '');
  const strArr = (val: unknown) =>
    Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];

  const rawExp = Array.isArray(raw.experience) ? raw.experience : [];
  const rawEdu = Array.isArray(raw.education) ? raw.education : [];
  const rawProj = Array.isArray(raw.projects) ? raw.projects : [];

  return {
    name: str(raw.name),
    title: str(raw.title),
    email: str(raw.email),
    phone: str(raw.phone),
    location: str(raw.location),
    linkedin: str(raw.linkedin ?? raw.linkedlin),
    summary: str(raw.summary),
    skills: strArr(raw.skills),
    experience: rawExp.map((item) => {
      const e = (item ?? {}) as Record<string, unknown>;
      return {
        company: str(e.company),
        role: str(e.role),
        duration: str(e.duration),
        bullets: strArr(e.bullets),
      };
    }),
    education: rawEdu.map((item) => {
      const e = (item ?? {}) as Record<string, unknown>;
      return {
        institution: str(e.institution ?? e.instituion),
        degree: str(e.degree),
        year: str(e.year ?? e.bullets),
      };
    }),
    projects: rawProj.map((item) => {
      const p = (item ?? {}) as Record<string, unknown>;
      return {
        name: str(p.name),
        description: str(p.description),
        tech: str(p.tech),
      };
    }),
    certifications: strArr(raw.certifications),
  };
}

export const authApi = {
  signup: (data: { username: string; email: string; password: string }) =>
    request<AuthResponse>('/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  signin: (data: { email: string; password: string; username?: string }) =>
    request<AuthResponse>('/signin', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  me: () =>
    request<{ user: AuthResponse['user'] }>('/me', {
      method: 'GET',
    }),

  logout: () =>
    request<{ message: string }>('/logout', {
      method: 'GET',
    }),
};

export const interviewApi = {
  analyzeResume: (formData: FormData) =>
    request<ApiEnvelope<InterviewReport>>('/interview', {
      method: 'POST',
      body: formData,
    }),

  getReports: () =>
    request<ApiEnvelope<ReportSummary[]>>('/reports', {
      method: 'GET',
    }),

  getReportById: (id: string) =>
    request<ApiEnvelope<InterviewReport>>(`/reports/${encodeURIComponent(id)}`, {
      method: 'GET',
    }),

  generateTailoredResume: async (id: string): Promise<ApiEnvelope<TailoredResume>> => {
    const res = await request<ApiEnvelope<Record<string, unknown>>>(
      `/reports/${encodeURIComponent(id)}/tailored-resume`,
      { method: 'POST' }
    );
    return {
      success: res.success,
      data: normalizeTailoredResume(res.data ?? {}),
    };
  },
};
