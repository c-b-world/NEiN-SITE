import { useCallback, useEffect, useState } from 'react';

export interface RouteState {
  path: string;
  segments: string[];
  query: URLSearchParams;
  anchor: string;
}

export function parseHashRoute(rawHash: string): RouteState {
  let hash = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  if (!hash || hash === '/') {
    return { path: '/', segments: [], query: new URLSearchParams(), anchor: '' };
  }
  if (!hash.startsWith('/')) {
    hash = '/' + hash;
  }

  // Optional secondary anchor via ~ or second # if present
  let anchor = '';
  const hashIdx = hash.indexOf('#');
  if (hashIdx !== -1) {
    anchor = hash.slice(hashIdx + 1);
    hash = hash.slice(0, hashIdx);
  }

  let queryString = '';
  const queryIdx = hash.indexOf('?');
  if (queryIdx !== -1) {
    queryString = hash.slice(queryIdx + 1);
    hash = hash.slice(0, queryIdx);
  }

  const normalized = hash.replace(/\/+$/, '') || '/';
  const segments = normalized === '/' ? [] : normalized.slice(1).split('/').map(decodeURIComponent);

  return {
    path: normalized,
    segments,
    query: new URLSearchParams(queryString),
    anchor,
  };
}

export function navigateTo(path: string): void {
  const target = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : '/' + path}`;
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useHashRouter(): RouteState & { navigate: (path: string) => void } {
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    navigateTo(path);
  }, []);

  return { ...route, navigate };
}
