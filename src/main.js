/**
 * Entry point. The HTML is already complete (rendered at build time); this
 * file only layers motion and interaction on top, section by section, and
 * lazy-loads the 3D scene once the page has painted.
 */
import './styles/main.css';

import { env, supportsWebGL } from './core/env.js';
import { onFrame } from './core/loop.js';
import { initTimeline, stageAt, scroll, updateScroll } from './core/scroll.js';
import { state } from './core/state.js';

import { initReveal } from './effects/reveal.js';
import { initTilt } from './effects/tilt.js';
import { initMagnetic } from './effects/magnetic.js';
import { initCursor } from './effects/cursor.js';
import { initMarquee } from './effects/marquee.js';

import { initNav } from './sections/nav.js';
import { initHero } from './sections/hero.js';
import { initImpact } from './sections/impact.js';
import { initArchitecture } from './sections/architecture.js';
import { initExperience } from './sections/experience.js';
import { initSkills } from './sections/skills.js';
import { initProjects } from './sections/projects.js';
import { initContact } from './sections/contact.js';

const root = document.documentElement;
root.classList.replace('no-js', 'js');

const sectionEls = [...document.querySelectorAll('[data-section]')];

// 1. Sections — each owns its DOM and its effects.
initHero(env);
initImpact(env);
initArchitecture(env);
initExperience();
initSkills(env);
initProjects(env);
initContact();

// 2. Cross-cutting effects.
initNav(sectionEls);
initMarquee(env);
if (env.finePointer && !env.reducedMotion) {
  initTilt();
  initMagnetic();
  initCursor();
}

// 3. The timeline that links every section to the 3D scene.
initTimeline(sectionEls);
onFrame((_, dt) => {
  updateScroll(dt);
  state.stage = stageAt(scroll.y);
});

// Reveal after fonts are ready so split letters measure correctly.
(document.fonts?.ready ?? Promise.resolve()).then(initReveal);

// 4. 3D scene: skipped for reduced motion or without WebGL (CSS gradient remains).
const stage = document.getElementById('stage');
if (stage && !env.reducedMotion && supportsWebGL()) {
  const load = () =>
    import('./webgl/scene.js')
      .then(({ createScene }) =>
        createScene({
          container: stage,
          shapeNames: sectionEls.map((s) => s.dataset.shape),
          monogramText: document.querySelector('.brand')?.firstChild?.textContent?.trim() || 'FR',
          env,
        }),
      )
      .catch((err) => console.warn('3D scene disabled:', err));
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 1200 });
  else setTimeout(load, 200);
}
