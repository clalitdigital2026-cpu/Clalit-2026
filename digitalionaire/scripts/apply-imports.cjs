// Applies content files from content/imports/*.json to Firestore (free Spark layout: bank/* documents).
// Each file runs ONCE: a marker document imports/{id} is written after it succeeds, so later admin edits
// are never overwritten by re-deploys. Credentials: Application Default Credentials (set by the CI auth step).
// File format: { id, categories?: Category[], deleteQuestionsInCategories?: string[], questions?: Question[],
//               updates?: { id, set: Partial<Question> }[],  deleteQuestions?: string[],
//               replaceDepartments?: Department[],  (replaces the whole department list)
//               deleteResultsOutsideDepartments?: true }  (removes leaderboard entries + games whose department is not in bank/departments)
//               (updates merge fields into existing questions; deleteQuestions removes by id)
const fs = require('fs');
const path = require('path');
const { initializeApp, applicationDefault } = require('../functions/node_modules/firebase-admin/lib/app');
const { getFirestore } = require('../functions/node_modules/firebase-admin/lib/firestore');

const DIR = path.join(__dirname, '..', 'content', 'imports');
const project = process.env.GCLOUD_PROJECT;
if (!project) { console.error('GCLOUD_PROJECT is not set'); process.exit(1); }
initializeApp({ credential: applicationDefault(), projectId: project });
const db = getFirestore();

(async () => {
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort() : [];
  if (!files.length) return console.log('no imports');
  for (const f of files) {
    const imp = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    if (!imp.id) throw new Error(`${f}: missing id`);
    const marker = db.doc(`imports/${imp.id}`);
    if ((await marker.get()).exists) { console.log(`skip ${imp.id} (already applied)`); continue; }
    const now = Date.now();
    await db.runTransaction(async (tx) => {
      const qRef = db.doc('bank/questions'), cRef = db.doc('bank/categories');
      const dRef = db.doc('bank/departments');
      const [qSnap, cSnap] = await Promise.all([tx.get(qRef), tx.get(cRef)]);
      const qItems = { ...(qSnap.data()?.items ?? {}) };
      const cItems = { ...(cSnap.data()?.items ?? {}) };
      let removed = 0;
      for (const catId of imp.deleteQuestionsInCategories ?? []) {
        for (const [id, q] of Object.entries(qItems)) if (q.categoryId === catId) { delete qItems[id]; removed++; }
      }
      for (const c of imp.categories ?? []) cItems[c.id] = { ...(cItems[c.id] ?? {}), ...c, isDemo: false };
      for (const q of imp.questions ?? []) qItems[q.id] = { ...q, createdAt: now, updatedAt: now };
      for (const id of imp.deleteQuestions ?? []) {
        if (!qItems[id]) throw new Error(`delete: question ${id} not found`);
        delete qItems[id]; removed++;
      }
      for (const u of imp.updates ?? []) {
        if (!qItems[u.id]) throw new Error(`update: question ${u.id} not found`);
        qItems[u.id] = { ...qItems[u.id], ...u.set, updatedAt: now };
      }
      const size = Buffer.byteLength(JSON.stringify(qItems));
      if (size > 950000) throw new Error(`question bank would be ${size} bytes (limit ~1MB)`);
      if (imp.replaceDepartments) {
        const dItems = {};
        imp.replaceDepartments.forEach((d, i) => { dItems[d.id] = { hidden: false, order: i + 1, ...d }; });
        tx.set(dRef, { items: dItems });
      }
      tx.set(qRef, { items: qItems });
      tx.set(cRef, { items: cItems });
      tx.set(marker, { appliedAt: now, file: f, removed, added: (imp.questions ?? []).length, updated: (imp.updates ?? []).length, categories: (imp.categories ?? []).map((c) => c.id) });
      console.log(`apply ${imp.id}: removed ${removed} questions, added ${(imp.questions ?? []).length}, updated ${(imp.updates ?? []).length}, categories ${(imp.categories ?? []).length}`);
    });
    if (imp.deleteResultsOutsideDepartments) {
      const valid = new Set(Object.keys((await db.doc('bank/departments').get()).data()?.items ?? {}));
      const board = db.doc('board/main');
      const removedBoard = await db.runTransaction(async (tx) => {
        const items = { ...((await tx.get(board)).data()?.items ?? {}) };
        let n = 0;
        for (const [k, e] of Object.entries(items)) if (!valid.has(e.departmentId)) { delete items[k]; n++; }
        tx.set(board, { items });
        return n;
      });
      const games = await db.collection('gameSessions').get();
      const stale = games.docs.filter((d) => !valid.has(d.data().departmentId));
      for (let i = 0; i < stale.length; i += 400) {
        const b = db.batch(); stale.slice(i, i + 400).forEach((d) => b.delete(d.ref)); await b.commit();
      }
      await marker.set({ removedLeaderboard: removedBoard, removedGames: stale.length, keptGames: games.size - stale.length }, { merge: true });
      console.log(`results outside departments: removed ${removedBoard} leaderboard entries and ${stale.length} games (kept ${games.size - stale.length})`);
    }
  }
})().catch((e) => { console.error('IMPORT FAILED:', e.message); process.exit(1); });
