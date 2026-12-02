/**
 * Tiny, safe-by-default HTML templating used at build time.
 *
 *   html`<p>${userText}</p>`   → userText is escaped
 *   html`<ul>${items.map(i => html`<li>${i}</li>`)}</ul>` → nested templates are trusted
 *
 * Every interpolated value is escaped unless it is itself the result of `html`.
 */

const SAFE = Symbol('safe-html');

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };

export const escape = (value) => String(value).replace(/[&<>"'`]/g, (ch) => ESCAPES[ch]);

const toSafe = (str) => ({ [SAFE]: true, toString: () => str });

const render = (value) => {
  if (value == null || value === false) return '';
  if (Array.isArray(value)) return value.map(render).join('');
  if (value[SAFE]) return value.toString();
  return escape(value);
};

export const html = (strings, ...values) =>
  toSafe(strings.reduce((out, str, i) => out + str + (i < values.length ? render(values[i]) : ''), ''));

/** Only allow http(s) and mailto links through to href attributes. */
export const safeUrl = (url) => (/^(https?:|mailto:)/i.test(url) ? url : '#');

/** Mark a trusted, already-safe string as HTML. Never pass user input here. */
export const raw = (str) => toSafe(String(str));
