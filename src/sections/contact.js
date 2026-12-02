/**
 * Contact: assembles the email address at runtime (it never appears whole in
 * the HTML), wires copy-to-clipboard, and pulses the 3D monogram on hover.
 */
import { splitWords } from '../effects/split.js';
import { pulseAt } from '../core/state.js';

const toast = (msg) => {
  const el = document.querySelector('[data-toast]');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('is-visible'), 2200);
};

const addressOf = (el) => `${el.dataset.u}@${el.dataset.d}`;

export const initContact = () => {
  const title = document.querySelector('[data-split-words]');
  if (title) splitWords(title);

  const mail = document.querySelector('[data-email]');
  if (mail) {
    mail.href = `mailto:${addressOf(mail)}`;
    mail.addEventListener('pointerenter', () => {
      const r = mail.getBoundingClientRect();
      pulseAt(r.left + r.width / 2, r.top + r.height / 2);
    });
  }

  const text = document.querySelector('[data-email-text]');
  if (text && mail) text.textContent = addressOf(mail);

  const copy = document.querySelector('[data-copy-email]');
  if (copy && navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(addressOf(copy));
        toast('Email copied to clipboard');
      } catch {
        toast('Could not copy — please select the address below');
      }
    });
  }
};
