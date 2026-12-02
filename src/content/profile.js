/**
 * Single source of truth for every piece of text on the site.
 * Edit this file to update the portfolio — the HTML is rendered from it at
 * build time (see build/render-plugin.js), so nothing here runs in the browser.
 */

export const site = {
  // Change this once you own the domain. Used for canonical URL, OG tags, sitemap.
  url: 'https://fahmirbbni.github.io/new-portofolio',
  title: 'Fahmi Robbani — Product Engineer',
  description:
    'Product-minded full-stack engineer with 5 years of experience shipping web and mobile products with TypeScript, React/Next.js and Flutter, and building AI tooling.',
  themeColor: '#07080b',
  locale: 'en',
};

export const person = {
  name: 'Fahmi Robbani',
  firstName: 'Fahmi',
  lastName: 'Robbani',
  monogram: 'FR',
  roles: ['Product Engineer', 'AI Application Engineer', 'Full-Stack Engineer', 'Software Engineer'],
  availability: 'Open to remote & relocation',
  // Split so the address never appears as one string in the HTML (light scraper protection).
  email: { user: 'fr.proffesional', domain: 'gmail.com' },
  links: [
    { label: 'GitHub', href: 'https://github.com/fahmirbbn' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/fahmi-robbani' },
  ],
};

export const hero = {
  kicker: 'Portfolio',
  lead: 'I turn business problems into shipped web and mobile products — and build the AI tooling that makes teams faster.',
};

export const impact = {
  eyebrow: '01 — Impact',
  statement:
    'Five years of owning features from requirements to production. Server-first architectures, legacy-to-modern migrations, and AI workflows that ship — measured in money saved and people served.',
  stats: [
    { value: 1, prefix: 'IDR ', suffix: 'B', label: 'saved per year with plantation decision apps' },
    { value: 4, suffix: '%', label: 'cut in spare-parts spend via an AI/ML inspection checklist' },
    { value: 200, suffix: '+', label: 'active users on a patrol app, 95% satisfaction' },
    { value: 3, suffix: '', label: 'countries and 4 languages served by Velocity' },
  ],
};

export const architecture = {
  eyebrow: '02 — How I build',
  title: 'From idea to deployment.',
  intro:
    'A practical approach to building reliable products, from understanding the problem to shipping and improving the result.',
  layers: [
    { name: 'Plan', detail: 'Understand the problem, clarify requirements and define what success looks like.' },
    { name: 'Design', detail: 'Shape the user experience, choose the right tools and plan the architecture.' },
    { name: 'Build', detail: 'Develop the product in small, maintainable increments with feedback along the way.' },
    { name: 'Test', detail: 'Check functionality, security and performance before the product reaches users.' },
    { name: 'Deploy & improve', detail: 'Release, monitor and refine the product based on real-world use.' },
  ],
};

export const experience = {
  eyebrow: '03 — Experience',
  title: 'Where I have shipped.',
  jobs: [
    {
      company: 'Vantage Point Security',
      role: 'App Developer — Full-Stack Software Engineer',
      period: 'Aug 2025 — Present',
      summary:
        'One of 3 core engineers rebuilding Velocity, a penetration-testing reporting platform, from Flutter to Next.js 16, React 19 and TypeScript. It serves consultants in Indonesia, Singapore and Thailand in 4 languages.',
      points: [
        'Built features on a layered, server-first architecture (routes → feature modules → Server Actions → repositories → gRPC), keeping session, JWT and request-signing logic on the server. Fixed an ownership-check bypass in edit sessions.',
        'Designed migration safety guards that block unsafe legacy projects from setup, report signing and export, protecting client-report integrity while V1 and V2 run side by side.',
        'Owned end-to-end features: consultant scheduling with country-based access rules, project duplication, a CVSS risk calculator, multilingual translation and a rich Markdown report editor.',
        'Built and maintained an MCP (Model Context Protocol) server connecting AI assistants to application workflows, and tuned AI features for faster responses.',
        'Led a data migration from Dynamics 365 to WorkflowMax with minimal downtime. On the Flutter V1 app, shipped PDF export, Excel utilization reports and client-specific reports.',
      ],
      tags: ['Next.js 16', 'React 19', 'TypeScript', 'gRPC', 'MCP', 'Flutter'],
    },
    {
      company: 'Great Giant Food',
      role: 'Fullstack Developer',
      period: 'Mar 2023 — Jul 2025',
      summary: 'Developed and maintained plantation management apps for 100+ users, supporting decision-making and achieving IDR 1B in annual fertilizer cost savings.',
      points: [
        'Optimized server resource usage, including RAM and CPU, and reduced infrastructure costs through efficient server management.',
        'Integrated multiple plantation systems end-to-end to ensure data consistency across operations.',
        'Built an AI/ML-powered checklist application for heavy equipment, reducing spare parts costs by 4% per year.',
        'Implemented daily, weekly and monthly automated reporting with Email and WhatsApp notifications, improving operational visibility and responsiveness.',
      ],
      tags: ['Laravel', 'PHP', 'MySQL', 'Applied ML', 'Azure'],
    },
    {
      company: 'PT. MNC Land Tbk',
      role: 'Fullstack Developer',
      period: 'Sep 2021 — Feb 2023',
      summary: 'Developed a patrol application for security employees in the MNC area, used by 200 active users and rated 95% for satisfaction and usefulness in the 2022–2023 survey.',
      points: [
        'Enhanced application features, fixed bugs and optimized performance, reliability and efficiency.',
        'Documented supported systems and applications to train new and existing team members.',
        'Monitored company systems regularly to identify improvements and increase business efficiency.',
        'Awarded Best Performance Developer, MNC Land IT Team (2021 — 2022).',
      ],
      tags: ['Flutter', 'Dart', 'PHP', 'REST'],
    },
  ],
};

export const skills = {
  eyebrow: '04 — Toolkit',
  title: 'Drag the sphere.',
  hint: 'Spin it, then pick a tag to see where it fits.',
  groups: [
    { name: 'Product Engineering', items: ['Feature ownership', 'UI/UX design', 'Requirements', 'Impact delivery'] },
    { name: 'Architecture', items: ['Layered design', 'Server/client boundaries', 'gRPC', 'REST', 'Data migration'] },
    { name: 'AI Engineering', items: ['MCP servers', 'LLM workflows', 'Applied ML'] },
    { name: 'Frontend & Mobile', items: ['TypeScript', 'JavaScript', 'React 19', 'Next.js 16', 'Tailwind CSS', 'Zustand', 'Flutter', 'Dart'] },
    { name: 'Backend & Data', items: ['Node.js', 'PHP', 'Laravel', 'Protobuf', 'MySQL', 'SQLite'] },
    { name: 'Cloud & Quality', items: ['AWS', 'Azure', 'Docker', 'GitHub', 'Playwright', 'Unit testing', 'CI', 'Postman'] },
  ],
};

export const marquee = ['TypeScript', 'React 19', 'Next.js 16', 'Flutter', 'MCP', 'gRPC', 'Laravel', 'AWS', 'Playwright'];

export const projects = {
  eyebrow: '05 — Side projects & recognition',
  title: 'Flip the cards.',
  cards: [
    {
      kind: 'Side project',
      title: 'Clinic Management App',
      front: 'Flutter · Tablet',
      back: 'Tablet-first scheduling, medical records and QRIS payment for small clinics.',
    },
    {
      kind: 'Side project',
      title: 'POS Cafe System',
      front: 'Payments · Hardware',
      back: 'Point of sale with payments and Bluetooth receipt printing, built for busy counters.',
    },
    {
      kind: 'Award',
      title: 'Code Clash Challenge',
      front: 'AWS event · 2024',
      back: 'Recognised at the AWS event hosted by Gunung Sewu Kencana.',
    },
    {
      kind: 'Award',
      title: 'Best Performance Developer',
      front: 'MNC Land · 2021 — 2022',
      back: 'Awarded by the MNC Land IT team for delivery and reliability.',
    },
  ],
  education: {
    school: 'IPB University (Bogor Agricultural University)',
    degree: 'Bachelor of Animal Science',
    period: '2015 — 2020',
  },
  languages: 'English — professional working proficiency · Indonesian — native',
};

export const contact = {
  eyebrow: '06 — Contact',
  title: "Let's build something that ships.",
  lead: 'Open to remote roles and relocation. The fastest way to reach me is email.',
};

// Order matters: each section is paired with a 3D shape in src/webgl/shapes.js.
export const sections = [
  { id: 'hero', label: 'Intro', shape: 'sphere' },
  { id: 'impact', label: 'Impact', shape: 'rings' },
  { id: 'architecture', label: 'Build', shape: 'layers' },
  { id: 'experience', label: 'Work', shape: 'helix' },
  { id: 'skills', label: 'Toolkit', shape: 'galaxy' },
  { id: 'projects', label: 'Projects', shape: 'wave' },
  { id: 'contact', label: 'Contact', shape: 'monogram' },
];
