const APP_FRAME_ANCESTORS = [
  "'self'",
  'https://ui-color-palette.com',
  'https://*.netlify.app',
  'http://localhost:*',
]

export const isEmbedPath = (pathname: string): boolean =>
  pathname === '/embed' || pathname.startsWith('/embed/')

export const frameAncestorsFor = (pathname: string): string =>
  `frame-ancestors ${isEmbedPath(pathname) ? '*' : APP_FRAME_ANCESTORS.join(' ')}`
