/**
 * Security policy for the deployed site — one place, used by the build to
 * emit a `_headers` file (Cloudflare Pages, Netlify) and a CSP <meta> tag
 * (fallback for hosts that cannot set headers, e.g. GitHub Pages).
 *
 * The site loads nothing from third parties, so the policy can stay strict.
 */

export const csp = {
  'default-src': ["'none'"],
  'script-src': ["'self'"],
  'style-src': ["'self'"],
  'img-src': ["'self'", 'data:'],
  'font-src': ["'self'"],
  'connect-src': ["'self'"],
  'manifest-src': ["'self'"],
  'base-uri': ["'none'"],
  'form-action': ["'none'"],
  'frame-ancestors': ["'none'"],
  'object-src': ["'none'"],
  'upgrade-insecure-requests': [],
};

// `frame-ancestors` is ignored inside <meta>, so it only goes in the header.
const META_EXCLUDED = new Set(['frame-ancestors']);

const serialize = (policy, filter = () => true) =>
  Object.entries(policy)
    .filter(([key]) => filter(key))
    .map(([key, values]) => [key, ...values].join(' '))
    .join('; ');

export const cspHeader = () => serialize(csp);
export const cspMeta = () => serialize(csp, (key) => !META_EXCLUDED.has(key));

export const headers = {
  'Content-Security-Policy': cspHeader(),
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

/** `_headers` file format shared by Cloudflare Pages and Netlify. */
export const headersFile = () => {
  const global = Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`).join('\n');
  return [
    '/*',
    global,
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');
};
