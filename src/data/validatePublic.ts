/**
 * Strict allow-list validator for public portfolio data.
 * Unknown keys are rejected, so draft-only fields (approved, confidential, notes, …)
 * can never be copied into public.json unnoticed.
 */
export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const DATE_RE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validatePublicData(data: unknown): ValidationResult {
  const errors: string[] = [];
  const err = (path: string, msg: string) => errors.push(`${path}: ${msg}`);

  const checkKeys = (o: Obj, path: string, required: string[], optional: string[] = []) => {
    for (const k of required) if (!(k in o)) err(path, `missing "${k}"`);
    for (const k of Object.keys(o)) {
      if (!required.includes(k) && !optional.includes(k)) err(path, `unexpected key "${k}"`);
    }
  };
  const str = (v: unknown, path: string, required = true) => {
    if (v === undefined && !required) return;
    if (typeof v !== 'string' || v.trim() === '') err(path, 'must be a non-empty string');
  };
  const strList = (v: unknown, path: string) => {
    if (!Array.isArray(v)) return err(path, 'must be an array');
    v.forEach((x, i) => str(x, `${path}[${i}]`));
  };
  const date = (v: unknown, path: string, required = true) => {
    if (v === undefined && !required) return;
    if (typeof v !== 'string' || !DATE_RE.test(v)) err(path, 'must be YYYY or YYYY-MM');
  };
  const httpsUrl = (v: unknown, path: string) => {
    try {
      if (typeof v !== 'string' || new URL(v).protocol !== 'https:') throw new Error();
    } catch {
      err(path, 'must be an https URL');
    }
  };
  const listOf = (v: unknown, path: string, each: (o: Obj, p: string) => void) => {
    if (!Array.isArray(v)) return err(path, 'must be an array');
    v.forEach((x, i) =>
      isObj(x) ? each(x, `${path}[${i}]`) : err(`${path}[${i}]`, 'must be an object'),
    );
  };

  if (!isObj(data)) return { ok: false, errors: ['root: must be an object'] };
  checkKeys(data, 'root', [
    'profile',
    'education',
    'experience',
    'skills',
    'projects',
    'achievements',
    'contact',
  ]);

  if (isObj(data.profile)) {
    checkKeys(data.profile, 'profile', ['displayName', 'headline', 'location', 'summary']);
    for (const k of ['displayName', 'headline', 'location', 'summary'])
      str(data.profile[k], `profile.${k}`);
  } else err('profile', 'must be an object');

  listOf(data.education, 'education', (o, p) => {
    checkKeys(o, p, ['qualification'], ['institution', 'start', 'end', 'status']);
    str(o.institution, `${p}.institution`, false);
    str(o.qualification, `${p}.qualification`);
    date(o.start, `${p}.start`, false);
    date(o.end, `${p}.end`, false);
    str(o.status, `${p}.status`, false);
  });

  listOf(data.experience, 'experience', (o, p) => {
    checkKeys(o, p, ['organization', 'role'], ['start', 'end', 'past', 'highlights']);
    str(o.organization, `${p}.organization`);
    str(o.role, `${p}.role`);
    date(o.start, `${p}.start`, false);
    date(o.end, `${p}.end`, false);
    if (o.past !== undefined && typeof o.past !== 'boolean') err(`${p}.past`, 'must be a boolean');
    if (o.highlights !== undefined) strList(o.highlights, `${p}.highlights`);
  });

  if (isObj(data.skills)) {
    checkKeys(data.skills, 'skills', ['professional', 'learning']);
    strList(data.skills.professional, 'skills.professional');
    strList(data.skills.learning, 'skills.learning');
  } else err('skills', 'must be an object');

  const ids = new Set<string>();
  listOf(data.projects, 'projects', (o, p) => {
    checkKeys(
      o,
      p,
      ['id', 'name', 'summary'],
      ['role', 'features', 'stack', 'status', 'links', 'logo', 'screenshots'],
    );
    if (typeof o.id !== 'string' || !ID_RE.test(o.id)) err(`${p}.id`, 'must be a lowercase slug');
    else if (ids.has(o.id)) err(`${p}.id`, 'duplicate id');
    else ids.add(o.id);
    str(o.name, `${p}.name`);
    str(o.summary, `${p}.summary`);
    str(o.role, `${p}.role`, false);
    str(o.status, `${p}.status`, false);
    if (o.features !== undefined) strList(o.features, `${p}.features`);
    if (o.stack !== undefined) strList(o.stack, `${p}.stack`);
    if (o.links !== undefined) {
      if (!isObj(o.links)) err(`${p}.links`, 'must be an object');
      else {
        checkKeys(o.links, `${p}.links`, [], ['demo', 'source']);
        if (o.links.demo !== undefined) httpsUrl(o.links.demo, `${p}.links.demo`);
        if (o.links.source !== undefined) httpsUrl(o.links.source, `${p}.links.source`);
      }
    }
    if (
      o.logo !== undefined &&
      (typeof o.logo !== 'string' ||
        !/^assets\/images\/projects\/[\w./-]+$/.test(o.logo) ||
        o.logo.includes('..'))
    )
      err(`${p}.logo`, 'must be a relative path under assets/images/projects/');
    if (o.screenshots !== undefined) {
      listOf(o.screenshots, `${p}.screenshots`, (s, sp) => {
        checkKeys(s, sp, ['src', 'alt']);
        if (
          typeof s.src !== 'string' ||
          !/^assets\/images\/projects\/[\w./-]+$/.test(s.src) ||
          s.src.includes('..')
        )
          err(`${sp}.src`, 'must be a relative path under assets/images/projects/');
        str(s.alt, `${sp}.alt`);
      });
    }
  });

  listOf(data.achievements, 'achievements', (o, p) => {
    checkKeys(o, p, ['title'], ['description', 'date']);
    str(o.title, `${p}.title`);
    str(o.description, `${p}.description`, false);
    date(o.date, `${p}.date`, false);
  });

  if (isObj(data.contact)) {
    const c = data.contact;
    checkKeys(c, 'contact', [], ['email', 'github', 'linkedin', 'phone', 'resume']);
    if (c.email !== undefined && (typeof c.email !== 'string' || !EMAIL_RE.test(c.email)))
      err('contact.email', 'must be a valid email');
    if (c.github !== undefined) httpsUrl(c.github, 'contact.github');
    if (c.linkedin !== undefined) httpsUrl(c.linkedin, 'contact.linkedin');
    if (c.phone !== undefined && (typeof c.phone !== 'string' || !/^\+\d{8,15}$/.test(c.phone)))
      err('contact.phone', 'must be in international format, e.g. +911234567890');
    if (
      c.resume !== undefined &&
      (typeof c.resume !== 'string' || !/^assets\/documents\/[\w.-]+\.pdf$/.test(c.resume))
    )
      err('contact.resume', 'must be a relative path like assets/documents/resume.pdf');
  } else err('contact', 'must be an object');

  return { ok: errors.length === 0, errors };
}
