/**
 * HttpClient — singleton HTTP transport class.
 *
 * Responsibilities (SRP):
 *  - Base URL resolution
 *  - Authorization header injection via Clerk `getToken`
 *  - JSON serialisation / deserialisation
 *  - Unified error parsing + Sentry breadcrumbs
 *
 * All service classes depend on this abstraction, never on raw `fetch` (DIP).
 */

import * as Sentry from '@sentry/react';
import type { RequestOptions, HttpMethod } from '@/types';

const API_BASE_URL: string = (
  (process.env.NEXT_PUBLIC_API_URL ?? '') as string
).replace(/\/+$/, '');

// Augment the native Error so we can attach an HTTP status code
interface ApiError extends Error {
  status?: number;
}

export class HttpClient {
  private static instance: HttpClient | null = null;
  private readonly baseUrl: string;

  private constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  /** Returns the singleton HttpClient instance. */
  static getInstance(): HttpClient {
    if (!HttpClient.instance) {
      HttpClient.instance = new HttpClient(API_BASE_URL);
    }
    return HttpClient.instance;
  }

  /**
   * Core request method — all convenience wrappers delegate here.
   * @throws {ApiError} on network failure or non-2xx response
   */
  async request<T = unknown>(path: string, opts: RequestOptions = {}): Promise<T> {
    const { getToken, method = 'GET', body, headers: extraHeaders = {} } = opts;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...extraHeaders,
    };

    if (getToken) {
      const token = await getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${this.baseUrl}${path}`;
    let res: Response;

    try {
      res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (networkError) {
      Sentry.addBreadcrumb({
        category: 'api',
        message: `${method} ${path}`,
        level: 'error',
        data: { network: true },
      });
      Sentry.captureException(networkError, {
        tags: { 'api.fetch': 'network' },
        extra: { path, method },
      });
      throw networkError;
    }

    const data = await res.json();

    Sentry.addBreadcrumb({
      category: 'api',
      message: `${method} ${path}`,
      level: res.ok ? 'info' : 'warning',
      data: { status: res.status },
    });

    if (!res.ok) {
      const message: string =
        typeof data?.error === 'string'
          ? data.error
          : typeof data?.message === 'string'
            ? data.message
            : res.statusText;

      const err: ApiError = new Error(message || 'Request failed');
      err.status = res.status;

      if (res.status >= 500) {
        Sentry.captureException(err, {
          tags: { 'api.fetch': 'http', 'http.status': String(res.status) },
          extra: { path, method, status: res.status },
        });
      }

      throw err;
    }

    return data as T;
  }

  // ─── Convenience wrappers ────────────────────────────────────────────────

  get<T = unknown>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'GET' });
  }

  post<T = unknown>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'POST', body });
  }

  put<T = unknown>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'PUT', body });
  }

  patch<T = unknown>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'PATCH', body });
  }

  delete<T = unknown>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'DELETE' });
  }
}

/** Convenience singleton export */
export const httpClient = HttpClient.getInstance();
