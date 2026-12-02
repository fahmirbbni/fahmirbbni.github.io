/**
 * Text splitting for per-character and per-word animation. Built with
 * createElement/textContent only (no innerHTML), and the original text stays
 * available to assistive tech via aria-label on the parent.
 */

const span = (className, text) => {
  const el = document.createElement('span');
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
};

/** Split each direct child "line" of `root` into .char spans with a running --ci index. */
export const splitChars = (root) => {
  let ci = 0;
  for (const line of root.children) {
    const text = line.textContent.trim();
    line.textContent = '';
    line.classList.add('split-line');
    line.setAttribute('aria-hidden', 'true');
    for (const ch of text) {
      const c = span('char', ch === ' ' ? ' ' : ch);
      c.style.setProperty('--ci', ci++);
      line.append(c);
    }
  }
};

/** Split an element's text into masked words with a --wi index. */
export const splitWords = (root, { mask = true } = {}) => {
  const words = root.textContent.trim().split(/\s+/);
  root.setAttribute('aria-label', words.join(' '));
  root.textContent = '';
  return words.map((word, wi) => {
    const w = span('word', word);
    w.style.setProperty('--wi', wi);
    w.setAttribute('aria-hidden', 'true');
    if (mask) {
      const m = span('word-mask');
      m.append(w);
      root.append(m, ' ');
    } else {
      root.append(w, ' ');
    }
    return w;
  });
};
