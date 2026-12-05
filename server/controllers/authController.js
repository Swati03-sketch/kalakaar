const { db } = require('../config/firebase');

async function registerUser(req, res, next) {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const accountType = body.accountType;
  const { uid, email } = req.user;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }
  if (name.length > 100) {
    return res.status(400).json({ success: false, message: 'Name must be 100 characters or fewer' });
  }
  if (!['customer', 'seller'].includes(accountType)) {
    return res.status(400).json({ success: false, message: 'accountType must be customer or seller' });
  }
  if (!email) {
    return res.status(400).json({ success: false, message: 'The authenticated Firebase account must have an email address' });
  }

  const role = accountType;
  const status = role === 'seller' ? 'pending' : 'active';
  const now = new Date().toISOString();
  const userRef = db.collection('users').doc(uid);
  const applicationRef = db.collection('sellerApplications').doc(uid);

  try {
    await db.runTransaction(async (transaction) => {
      const existingUser = await transaction.get(userRef);
      if (existingUser.exists) {
        const duplicateError = new Error('A user profile already exists for this account');
        duplicateError.code = 'USER_ALREADY_REGISTERED';
        throw duplicateError;
      }

      transaction.create(userRef, {
        uid,
        name,
        email,
        role,
        status,
        createdAt: now,
        updatedAt: now
      });

      if (role === 'seller') {
        transaction.create(applicationRef, {
          uid,
          name,
          email,
          status: 'pending',
          createdAt: now,
          updatedAt: now
        });
      }
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { uid, name, email, role, status }
    });
  } catch (error) {
    if (error.code === 'USER_ALREADY_REGISTERED') {
      return res.status(409).json({ success: false, message: error.message });
    }
    return next(error);
  }
}

async function getCurrentUser(req, res, next) {
  try {
    const userSnapshot = await db.collection('users').doc(req.user.uid).get();
    if (!userSnapshot.exists) {
      return res.status(404).json({ success: false, message: 'User profile not found; complete registration first' });
    }

    const profile = userSnapshot.data();
    return res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully',
      data: {
        uid: req.user.uid,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        status: profile.status
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { registerUser, getCurrentUser };
