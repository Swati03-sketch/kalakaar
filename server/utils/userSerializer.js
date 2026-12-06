const PUBLIC_USER_FIELDS = [
  'uid', 'name', 'email', 'phone', 'profileImage', 'role', 'status',
  'location', 'address', 'createdAt', 'updatedAt', 'isDeleted'
];

function serializeUser(user = {}) {
  const result = {};
  for (const field of PUBLIC_USER_FIELDS) {
    if (user[field] !== undefined) {
      const value = user[field];
      result[field] = value && typeof value.toDate === 'function'
        ? value.toDate().toISOString()
        : value;
    }
  }
  return result;
}

module.exports = { serializeUser };
