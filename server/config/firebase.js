const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

let serviceAccount;
if (process.env.FIREBASE_SERVICE_ACCOUNT !== undefined) {
  try {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } catch (_error) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT must contain valid service account JSON");
  }
} else {
  try {
    serviceAccount = require("../serviceAccountKey.json");
  } catch (_error) {
    throw new Error("Firebase credentials are unavailable: set FIREBASE_SERVICE_ACCOUNT or provide server/serviceAccountKey.json for local development");
  }
}

let credential;
try {
  credential = cert(serviceAccount);
} catch (_error) {
  throw new Error("Firebase service account credentials are invalid");
}

const app = getApps().length ? getApps()[0] : initializeApp({ credential });

const db = getFirestore(app);
const auth = getAuth(app);

module.exports = { app, db, auth };
