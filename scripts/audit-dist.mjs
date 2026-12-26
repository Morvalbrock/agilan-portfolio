// Fails if any string from unapproved draft records (records marked "approved": true are skipped) appears in the built bundle.
// Drafts are gitignored, so this is meaningful on a machine that has them; on a clean clone it
// still checks for reference-asset leakage and reports that no drafts were available.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const draftDir = 'src/data/draft';
if (!existsSync(dist)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(2);
}

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(dist);
const problems = [];

for (const f of files) {
  if (/agilan-(original-photo|character-sheet)/i.test(f) || /reference-assets/i.test(f))
    problems.push(`reference asset in dist: ${f}`);
}

const needles = new Set();
const collect = (v, key = '') => {
  if (typeof v === 'string') {
    const k = key.toLowerCase();
    if (/^(name|company|institution|description|repo|draftproject)$/.test(k) && v.length >= 6)
      needles.add(v);
  } else if (Array.isArray(v)) v.forEach((x) => collect(x, key));
  else if (v && typeof v === 'object' && v.approved !== true)
    Object.entries(v).forEach(([k, x]) => collect(x, k));
};
let draftFiles = 0;
if (existsSync(draftDir)) {
  for (const f of readdirSync(draftDir).filter((x) => x.endsWith('.json'))) {
    draftFiles++;
    collect(JSON.parse(readFileSync(join(draftDir, f), 'utf8')));
  }
}

const textFiles = files.filter((f) => /\.(js|css|html|json|txt|xml|svg|map)$/i.test(f));
for (const f of textFiles) {
  const text = readFileSync(f, 'utf8');
  for (const n of needles) if (text.includes(n)) problems.push(`"${n}" found in ${f}`);
}

console.log(
  `audit-dist: scanned ${textFiles.length} text files, ${needles.size} draft strings from ${draftFiles} draft files.`,
);
if (!draftFiles) console.log('note: no draft files present; draft-string check was vacuous.');
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('audit-dist: OK');
