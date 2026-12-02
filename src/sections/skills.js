/** Skills: the tag sphere and the group list highlight each other. */
import { createTagSphere } from '../effects/tag-sphere.js';

export const initSkills = (env) => {
  const sphereEl = document.querySelector('[data-tag-sphere]');
  const groups = [...document.querySelectorAll('[data-group-item]')];
  let selected = -1;

  const sphere = sphereEl ? createTagSphere(sphereEl, { reducedMotion: env.reducedMotion, onPick: (g) => select(g) }) : null;

  function select(group) {
    selected = selected === group ? -1 : group;
    groups.forEach((li, i) => {
      const on = i === selected;
      li.classList.toggle('is-active', on);
      li.querySelector('[data-group-btn]').setAttribute('aria-pressed', String(on));
    });
    sphere?.highlight(selected);
  }

  groups.forEach((li, i) => li.querySelector('[data-group-btn]').addEventListener('click', () => select(i)));
};
