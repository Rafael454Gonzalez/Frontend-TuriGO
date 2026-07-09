import { API_URL } from '../config/api';

const API_BASE = API_URL.replace(/\/api\/?$/, '');

export function getAbsoluteUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('/')) return `${API_BASE}${url}`;
  if (/^https?:\/\/localhost(:\d+)?\//.test(url)) {
    const path = url.replace(/^https?:\/\/localhost(:\d+)?/, '');
    return `${API_BASE}${path}`;
  }
  return url;
}
