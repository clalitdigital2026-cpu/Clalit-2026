// Grants admin rights: node scripts/add-admin.cjs <email> ["display name"]
// Requires: `gcloud auth application-default login` (or GOOGLE_APPLICATION_CREDENTIALS) and the project id in GCLOUD_PROJECT.
const { initializeApp, applicationDefault } = require('./../functions/node_modules/firebase-admin/lib/app');
const { getAuth } = require('./../functions/node_modules/firebase-admin/lib/auth');
const { getFirestore } = require('./../functions/node_modules/firebase-admin/lib/firestore');
(async () => {
  const [email, name] = process.argv.slice(2);
  if (!email) { console.error('usage: node scripts/add-admin.cjs <email> ["name"]'); process.exit(1); }
  initializeApp({ credential: applicationDefault(), projectId: process.env.GCLOUD_PROJECT });
  const user = await getAuth().getUserByEmail(email);
  await getFirestore().doc(`admins/${user.uid}`).set({ email, name: name || email, createdAt: Date.now() });
  console.log(`✓ ${email} is now an admin (uid ${user.uid})`);
})().catch((e) => { console.error(e.message); process.exit(1); });
