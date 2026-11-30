// Grants admin rights to existing Firebase Auth users.
// Usage: node scripts/add-admin.cjs <email>[,<email>...] ["display name"]
// Credentials: Application Default Credentials (gcloud auth application-default login, or GOOGLE_APPLICATION_CREDENTIALS).
// Project: GCLOUD_PROJECT env var.
const { initializeApp, applicationDefault } = require('../functions/node_modules/firebase-admin/lib/app');
const { getAuth } = require('../functions/node_modules/firebase-admin/lib/auth');
const { getFirestore } = require('../functions/node_modules/firebase-admin/lib/firestore');
(async () => {
  const [emails, name] = process.argv.slice(2);
  if (!emails) { console.error('usage: node scripts/add-admin.cjs <email>[,<email>] ["name"]'); process.exit(1); }
  initializeApp({ credential: applicationDefault(), projectId: process.env.GCLOUD_PROJECT });
  let failed = 0;
  for (const email of emails.split(',').map((e) => e.trim()).filter(Boolean)) {
    try {
      const user = await getAuth().getUserByEmail(email);
      await getFirestore().doc(`admins/${user.uid}`).set({ email, name: name || email, updatedAt: Date.now() }, { merge: true });
      console.log(`✓ admin: ${email}`);
    } catch (e) {
      failed++;
      console.error(`✗ ${email}: ${e.code === 'auth/user-not-found' ? 'no such user — create it first in Firebase Console → Authentication' : e.message}`);
    }
  }
  process.exit(failed ? 1 : 0);
})();
