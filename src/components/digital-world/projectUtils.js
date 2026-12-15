/**
 * projectUtils.js
 * Validation + normalization for the central projects array.
 * Bad entries are skipped (never crash the world) and reported in `issues`.
 */

import { THEME_ORDER } from './layout.js';

export const THEME_IDS = THEME_ORDER;

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

const cleanString = (v) => (typeof v === 'string' ? v.trim() : '');

export function truncate(text, max) {
  const s = String(text || '');
  return s.length > max ? `${s.slice(0, Math.max(0, max - 1)).trimEnd()}…` : s;
}

export function splitParagraphs(text) {
  return cleanString(text)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Only http(s), mailto, and site-relative ("/x" or "#x") URLs are allowed. */
export function isSafeUrl(url, { allowDataImage = false } = {}) {
  if (typeof url !== 'string') return false;
  const u = url.trim();
  if (!u) return false;
  if (u.startsWith('/') && !u.startsWith('//')) return true;
  if (u.startsWith('#')) return true;
  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml);/i.test(u)) return true;
  try {
    const parsed = new URL(u);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export const isExternalUrl = (url) => /^https?:\/\//i.test(url);

function normalizeLinks(raw, where, issues) {
  if (raw == null) return [];
  if (!Array.isArray(raw)) {
    issues.push(`${where}.links: expected an array — ignored`);
    return [];
  }
  const out = [];
  raw.forEach((link, i) => {
    const url = cleanString(link && link.url);
    if (!isSafeUrl(url)) {
      issues.push(`${where}.links[${i}]: missing or unsafe url — skipped`);
      return;
    }
    out.push({ label: cleanString(link.label) || 'Open link', url });
  });
  return out;
}

function normalizeImage(raw, where, issues) {
  if (!raw) return null;
  const src = cleanString(raw.src);
  if (!isSafeUrl(src, { allowDataImage: true })) {
    issues.push(`${where}.image: missing or unsafe src — ignored`);
    return null;
  }
  return { src, alt: cleanString(raw.alt) };
}

/**
 * @typedef {Object} WorldProject
 * @property {string} id            unique, stable (used for saved progress)
 * @property {string} title
 * @property {'restaurant'|'boutique'|'atelier'|'academy'|'studio'} theme
 * @property {string} [buildingName] shorter text for the sign (defaults to title)
 * @property {string} [summary]
 * @property {string} [description]  blank line = new paragraph
 * @property {string[]} [tags]
 * @property {{label:string,url:string}[]} [links]
 * @property {{src:string,alt?:string}} [image]
 * @property {string|number} [year]
 * @property {string} [role]
 * @property {boolean} [hidden]      true = not shown in the world
 */

export function normalizeProjects(input) {
  const issues = [];
  if (!Array.isArray(input)) {
    issues.push('projects must be an array');
    return { projects: [], issues };
  }
  const seen = new Set();
  const projects = [];

  input.forEach((raw, index) => {
    const where = `projects[${index}]`;
    if (!raw || typeof raw !== 'object') {
      issues.push(`${where}: not an object — skipped`);
      return;
    }
    if (raw.hidden) return;

    const title = cleanString(raw.title);
    if (!title) {
      issues.push(`${where}: missing "title" — skipped`);
      return;
    }
    const theme = cleanString(raw.theme).toLowerCase();
    if (!THEME_IDS.includes(theme)) {
      issues.push(`${where} ("${title}"): theme "${raw.theme}" is not one of ${THEME_IDS.join(', ')} — skipped`);
      return;
    }

    let id = slugify(cleanString(raw.id) || title) || `project-${index + 1}`;
    if (seen.has(id)) {
      let n = 2;
      while (seen.has(`${id}-${n}`)) n += 1;
      issues.push(`${where} ("${title}"): duplicate id "${id}" — renamed to "${id}-${n}"`);
      id = `${id}-${n}`;
    }
    seen.add(id);

    const year = typeof raw.year === 'number' || typeof raw.year === 'string' ? String(raw.year).trim() : '';
    projects.push({
      id,
      title,
      theme,
      buildingName: cleanString(raw.buildingName) || title,
      summary: cleanString(raw.summary),
      description: cleanString(raw.description),
      tags: Array.isArray(raw.tags) ? raw.tags.map(cleanString).filter(Boolean) : [],
      links: normalizeLinks(raw.links, where, issues),
      image: normalizeImage(raw.image, where, issues),
      year,
      role: cleanString(raw.role),
      raw, // the original object, handy for custom renderers
    });
  });

  return { projects, issues };
}

export function groupProjectsByTheme(projects) {
  const groups = Object.fromEntries(THEME_IDS.map((t) => [t, []]));
  for (const p of projects) if (groups[p.theme]) groups[p.theme].push(p);
  return groups;
}

export function getProjectById(projects, id) {
  return projects.find((p) => p.id === id) || null;
}