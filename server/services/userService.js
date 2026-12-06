const { db } = require('../config/firebase');
const { serializeUser } = require('../utils/userSerializer');

const usersCollection = () => db.collection('users');

async function getUser(uid) {
  const snapshot = await usersCollection().doc(uid).get();
  return snapshot.exists ? serializeUser(snapshot.data()) : null;
}

async function updateUser(uid, updates) {
  const ref = usersCollection().doc(uid);
  const snapshot = await ref.get();
  if (!snapshot.exists) return null;

  const update = { ...updates, updatedAt: new Date().toISOString() };
  if (typeof update.name === 'string') update.nameLower = update.name.toLocaleLowerCase();
  if (update.status === 'active') update.isDeleted = false;
  await ref.update(update);
  return getUser(uid);
}

async function deactivateUser(uid) {
  const ref = usersCollection().doc(uid);
  const snapshot = await ref.get();
  if (!snapshot.exists) return null;
  await ref.update({ isDeleted: true, status: 'disabled', updatedAt: new Date().toISOString() });
  return getUser(uid);
}

function addBaseFilters(query, { role, status }) {
  if (role) query = query.where('role', '==', role);
  if (status) query = query.where('status', '==', status);
  return query;
}

async function listUsers({ role, status, search, page, pageSize, includeDeleted }) {
  let query = addBaseFilters(usersCollection(), { role, status });
  if (!includeDeleted) query = query.where('isDeleted', '==', false);

  if (search) {
    const prefix = search.toLocaleLowerCase();
    const end = `${prefix}\uf8ff`;
    const collection = usersCollection();
    const [nameSnapshot, emailSnapshot] = await Promise.all([
      collection.where('nameLower', '>=', prefix).where('nameLower', '<=', end).get(),
      collection.where('emailLower', '>=', prefix).where('emailLower', '<=', end).get()
    ]);
    const matched = new Map();
    for (const snapshot of [nameSnapshot, emailSnapshot]) {
      for (const doc of snapshot.docs) {
        const user = serializeUser(doc.data());
        if (role && user.role !== role) continue;
        if (status && user.status !== status) continue;
        if (!includeDeleted && user.isDeleted === true) continue;
        matched.set(doc.id, user);
      }
    }
    const users = [...matched.values()].sort((a, b) => (a.name || '').localeCompare(b.name || '') || String(a.uid || '').localeCompare(String(b.uid || '')));
    const offset = (page - 1) * pageSize;
    return { users: users.slice(offset, offset + pageSize), total: users.length };
  }

  const countSnapshot = await query.count().get();
  const pageSnapshot = await query.offset((page - 1) * pageSize).limit(pageSize).get();
  return {
    users: pageSnapshot.docs.map((doc) => serializeUser(doc.data())),
    total: countSnapshot.data().count
  };
}

async function setUserStatus(uid, status) {
  return updateUser(uid, { status });
}

module.exports = { getUser, updateUser, deactivateUser, listUsers, setUserStatus };
