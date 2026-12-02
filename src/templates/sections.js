/**
 * Build-time templates. Each function returns escaped, static HTML so the page
 * is fully readable (and indexable) before any JavaScript runs.
 */
import { html, raw, safeUrl } from './html.js';
import * as data from '../content/profile.js';

const pad = (n) => String(n).padStart(2, '0');

const sectionAttrs = (id) => {
  const index = data.sections.findIndex((s) => s.id === id);
  return { index, shape: data.sections[index].shape, label: data.sections[index].label };
};

const Section = (id, className, inner, extra = '') => {
  const { index, shape, label } = sectionAttrs(id);
  return html`<section id="${id}" class="section ${className}" data-section="${index}" data-shape="${shape}" aria-label="${label}"${raw(extra)}>${inner}</section>`;
};

const ExternalLink = ({ label, href }, className = 'link') =>
  html`<a class="${className}" href="${safeUrl(href)}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (opens in a new tab)</span></a>`;

export const Header = () => html`
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <a class="brand" href="#hero" aria-label="${data.person.name} — back to top">${data.person.monogram}<span class="brand__dot" aria-hidden="true"></span></a>
  <nav class="site-nav" aria-label="Sections">
    <ul>
      ${data.sections.slice(1).map((s) => html`<li><a href="#${s.id}" data-nav="${s.id}">${s.label}</a></li>`)}
    </ul>
  </nav>
  <p class="status mono"><span class="status__dot" aria-hidden="true"></span>${data.person.availability}</p>
</header>
<div class="rail" aria-hidden="true">
  <span class="rail__index mono" data-rail-index>01</span>
  <span class="rail__bar"><span class="rail__fill" data-rail-fill></span></span>
  <span class="rail__total mono">${pad(data.sections.length)}</span>
</div>`;

const Hero = () =>
  Section(
    'hero',
    'hero',
    html`
  <div class="container hero__inner">
    <p class="kicker mono" data-reveal>${data.hero.kicker}</p>
    <h1 class="hero__name" data-split aria-label="${data.person.name}">
      <span class="hero__line">${data.person.firstName}</span>
      <span class="hero__line hero__line--outline">${data.person.lastName}</span>
    </h1>
    <p class="hero__role" data-reveal>
      <span class="sr-only">${data.person.roles.join(', ')}</span>
      <span class="ticker" aria-hidden="true" data-ticker>
        ${data.person.roles.map((r, i) => html`<span class="ticker__item${i === 0 ? ' is-active' : ''}">${r}</span>`)}
      </span>
    </p>
    <p class="hero__lead" data-reveal>${data.hero.lead}</p>
    <div class="hero__actions" data-reveal>
      <a class="btn btn--primary" href="#experience" data-magnetic><span>See my work</span></a>
      <a class="btn" href="#contact" data-magnetic><span>Get in touch</span></a>
    </div>
  </div>
  <p class="scroll-cue mono" aria-hidden="true"><span class="scroll-cue__line"></span>Scroll</p>`,
  );

const Impact = () =>
  Section(
    'impact',
    'impact',
    html`
  <div class="container impact__grid">
    <p class="eyebrow mono">${data.impact.eyebrow}</p>
    <p class="impact__statement" data-scrub-words>${data.impact.statement}</p>
    <ul class="stats" role="list">
      ${data.impact.stats.map(
        (s) => html`
      <li class="stat" data-tilt>
        <span class="stat__value" data-count="${s.value}" data-prefix="${s.prefix ?? ''}" data-suffix="${s.suffix}">${s.prefix ?? ''}${s.value}${s.suffix}</span>
        <span class="stat__label">${s.label}</span>
      </li>`,
      )}
    </ul>
  </div>`,
  );

const Architecture = () =>
  Section(
    'architecture',
    'arch',
    html`
  <div class="arch__sticky">
    <div class="container arch__grid">
      <header class="arch__head">
        <p class="eyebrow mono">${data.architecture.eyebrow}</p>
        <h2 class="title">${data.architecture.title}</h2>
        <p class="arch__intro">${data.architecture.intro}</p>
      </header>
      <ol class="layers" data-layers>
        ${data.architecture.layers.map(
          (l, i) => html`
        <li class="layer${i === 0 ? ' is-active' : ''}" data-layer="${i}">
          <button class="layer__btn" type="button" data-layer-btn="${i}">
            <span class="layer__num mono">${pad(i + 1)}</span>
            <span class="layer__name">${l.name}</span>
          </button>
          <p class="layer__detail"><span>${l.detail}</span></p>
        </li>`,
        )}
      </ol>
    </div>
  </div>`,
    ' data-pin="architecture"',
  );

const Job = (job, i, total) => html`
<article class="job" data-tilt tabindex="0" aria-label="${job.company} experience">
  <header class="job__head">
    <p class="job__period mono">${job.period}</p>
    <p class="job__count mono" aria-hidden="true">${pad(i + 1)} / ${pad(total)}</p>
  </header>
  <h3 class="job__company">${job.company}</h3>
  <p class="job__role">${job.role}</p>
  <p class="job__summary">${job.summary}</p>
  <ul class="job__points">${job.points.map((p) => html`<li>${p}</li>`)}</ul>
  <ul class="tags" role="list" aria-label="Stack">${job.tags.map((t) => html`<li class="tag">${t}</li>`)}</ul>
</article>`;

const Experience = () =>
  Section(
    'experience',
    'exp',
    html`
  <div class="exp__sticky">
    <header class="container exp__head">
      <div>
        <p class="eyebrow mono">${data.experience.eyebrow}</p>
        <h2 class="title">${data.experience.title}</h2>
      </div>
      <span class="exp__progress" aria-hidden="true"><span class="exp__progress-fill" data-exp-fill></span></span>
    </header>
    <div class="exp__viewport">
      <div class="exp__track" data-exp-track>
        ${data.experience.jobs.map((j, i, all) => Job(j, i, all.length))}
      </div>
    </div>
  </div>`,
    ' data-pin="experience"',
  );

const Skills = () => {
  const tags = data.skills.groups.flatMap((g, gi) => g.items.map((item) => ({ item, gi })));
  return Section(
    'skills',
    'skills',
    html`
  <div class="container skills__grid">
    <header class="skills__head">
      <p class="eyebrow mono">${data.skills.eyebrow}</p>
      <h2 class="title">${data.skills.title}</h2>
      <p class="skills__hint">${data.skills.hint}</p>
    </header>
    <div class="sphere" data-tag-sphere aria-hidden="true">
      <div class="sphere__stage">
        ${tags.map((t) => html`<span class="sphere__tag" data-group="${t.gi}">${t.item}</span>`)}
      </div>
    </div>
    <ul class="groups" role="list">
      ${data.skills.groups.map(
        (g, gi) => html`
      <li class="group" data-group-item="${gi}">
        <button class="group__btn" type="button" data-group-btn="${gi}" aria-pressed="false">
          <span class="group__num mono">${pad(gi + 1)}</span>${g.name}
        </button>
        <p class="group__items">${g.items.join(' · ')}</p>
      </li>`,
      )}
    </ul>
  </div>`,
  );
};

const Marquee = () => html`
<div class="marquee" aria-hidden="true" data-marquee>
  <div class="marquee__track">
    ${[0, 1].map(() => html`<span class="marquee__group">${data.marquee.map((m) => html`<span class="marquee__item">${m}</span><span class="marquee__sep">✦</span>`)}</span>`)}
  </div>
</div>`;

const Projects = () =>
  Section(
    'projects',
    'projects',
    html`
  <div class="container">
    <header class="projects__head">
      <p class="eyebrow mono">${data.projects.eyebrow}</p>
      <h2 class="title">${data.projects.title}</h2>
    </header>
    <ul class="cards" role="list">
      ${data.projects.cards.map(
        (c) => html`
      <li class="cards__item" data-reveal>
        <button class="flip" type="button" aria-pressed="false" data-flip>
          <span class="flip__inner">
            <span class="flip__face flip__front">
              <span class="flip__kind mono">${c.kind}</span>
              <span class="flip__title">${c.title}</span>
              <span class="flip__meta">${c.front}</span>
              <span class="flip__cue mono" aria-hidden="true">Flip ↻</span>
            </span>
            <span class="flip__face flip__back">
              <span class="flip__kind mono">${c.kind}</span>
              <span class="flip__text">${c.back}</span>
            </span>
          </span>
        </button>
      </li>`,
      )}
    </ul>
    <dl class="facts" data-reveal>
      <div class="facts__row"><dt class="mono">Education</dt><dd>${data.projects.education.degree} — ${data.projects.education.school}, ${data.projects.education.period}</dd></div>
      <div class="facts__row"><dt class="mono">Languages</dt><dd>${data.projects.languages}</dd></div>
    </dl>
  </div>`,
  );

const Contact = () => {
  const { user, domain } = data.person.email;
  return Section(
    'contact',
    'contact',
    html`
  <div class="container contact__inner">
    <p class="eyebrow mono">${data.contact.eyebrow}</p>
    <h2 class="contact__title" data-split-words>${data.contact.title}</h2>
    <p class="contact__lead">${data.contact.lead}</p>
    <div class="contact__actions">
      <a class="btn btn--primary btn--lg" href="#contact" data-email data-u="${user}" data-d="${domain}" data-magnetic><span>Email me</span></a>
      <button class="btn btn--lg" type="button" data-copy-email data-u="${user}" data-d="${domain}" data-magnetic hidden><span>Copy address</span></button>
    </div>
    <p class="contact__address mono" data-email-text>${user} [at] ${domain}</p>
    <ul class="contact__links" role="list">
      ${data.person.links.map((l) => html`<li>${ExternalLink(l, 'link link--arrow')}</li>`)}
    </ul>
  </div>
  <footer class="footer container">
    <p class="mono">© ${data.person.name}</p>
    <a class="mono link" href="#hero">Back to top ↑</a>
  </footer>`,
  );
};

export const Body = () => html`
${Header()}
<div class="stage" id="stage" aria-hidden="true"></div>
<main id="main">
  ${Hero()}
  ${Impact()}
  ${Architecture()}
  ${Experience()}
  ${Skills()}
  ${Marquee()}
  ${Projects()}
  ${Contact()}
</main>
<div class="toast mono" role="status" aria-live="polite" data-toast></div>
<div class="cursor" aria-hidden="true"><span class="cursor__dot"></span><span class="cursor__ring"></span></div>`;

export const Head = () => {
  const { site, person } = data;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    jobTitle: person.roles[0],
    url: site.url,
    sameAs: person.links.map((l) => l.href),
    address: { '@type': 'PostalAddress', addressCountry: 'ID' },
  }).replace(/</g, '\\u003c');

  return html`
<title>${site.title}</title>
<meta name="description" content="${site.description}" />
<meta name="theme-color" content="${site.themeColor}" />
<meta name="color-scheme" content="dark" />
<link rel="canonical" href="${site.url}/" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${site.title}" />
<meta property="og:description" content="${site.description}" />
<meta property="og:url" content="${site.url}/" />
<meta property="og:image" content="${site.url}/og-image.png" />
<meta name="twitter:card" content="summary_large_image" />
<script type="application/ld+json">${raw(jsonLd)}</script>`;
};
