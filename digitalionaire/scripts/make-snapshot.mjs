// Writes <outDir>/bank-snapshot.json: a copy of the live question bank (public data) used as the
// offline fallback when the shared database is unreachable. Usage: node scripts/make-snapshot.mjs <outDir>
import fs from 'fs';
const env = Object.fromEntries(fs.readFileSync(new URL('../.env.firebase', import.meta.url), 'utf8').split('\n')
  .filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1).trim()]));
const base = `https://firestore.googleapis.com/v1/projects/${env.VITE_FIREBASE_PROJECT_ID}/databases/(default)/documents`;
const un = (v) => v == null ? null : 'stringValue' in v ? v.stringValue : 'booleanValue' in v ? v.booleanValue
  : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(un) : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, un(x)])) : null;
const get = async (path) => {
  const r = await fetch(`${base}/${path}?key=${env.VITE_FIREBASE_API_KEY}`);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return Object.fromEntries(Object.entries((await r.json()).fields || {}).map(([k, x]) => [k, un(x)]));
};
const items = async (path) => Object.entries((await get(path)).items || {}).map(([id, v]) => ({ ...v, id: v.id ?? id }));
const out = process.argv[2] || 'dist';
const snap = {
  createdAt: Date.now(),
  settings: await get('settings/game'),
  categories: await items('bank/categories'),
  questions: await items('bank/questions'),
  departments: await items('bank/departments'),
  leaderboard: (await get('board/main')).items || {},
};
fs.writeFileSync(`${out}/bank-snapshot.json`, JSON.stringify(snap));
console.log(`snapshot: ${snap.questions.length} questions, ${snap.categories.length} categories, ${snap.departments.length} departments, ${Object.keys(snap.leaderboard).length} leaderboard entries`);
