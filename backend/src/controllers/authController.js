const { findOrCreateUser } = require('../models/userModel');

/**
 * POST /api/auth/sync
 * Verifies Firebase ID token (via middleware) and creates or retrieves
 * the user profile in PostgreSQL.
 */
const syncUser = async (req, res) => {
  try {
    const { uid, email, name, firebase } = req.firebaseUser;

    if (!email) {
      return res.status(400).json({ error: 'Verified email is required for account creation' });
    }

    const authProvider = firebase?.sign_in_provider || 'password';
    const requestedTeacherOnboarding = Boolean(req.body?.requestedTeacherOnboarding);
    const requestedRole = req.body?.requestedRole;
    const adminCode = req.body?.adminCode;

    if (requestedRole === 'admin') {
      const expectedCode = process.env.ADMIN_ACCESS_CODE;
      if (!expectedCode || adminCode !== expectedCode) {
        return res.status(403).json({ error: 'Invalid admin passcode' });
      }
    }

    const { user, isNew } = await findOrCreateUser({
      firebaseUid: uid,
      name: name || req.body?.name,
      email,
      authProvider,
      requestedTeacherOnboarding,
      requestedRole,
    });

    return res.status(isNew ? 201 : 200).json({
      user,
      isNew,
    });
  } catch (error) {
    console.error('Error syncing user profile:', error.message);
    return res.status(500).json({ error: 'Failed to sync user profile' });
  }
};

/**
 * GET /api/auth/me
 * Returns the authenticated user's PostgreSQL profile.
 */
const getMe = async (req, res) => {
  return res.status(200).json({ user: req.user });
};

/**
 * GET /api/auth/admin-check
 * Protected endpoint for verifying admin role enforcement.
 */
const adminCheck = async (req, res) => {
  return res.status(200).json({
    authorized: true,
    role: req.user.role,
  });
};

module.exports = {
  syncUser,
  getMe,
  adminCheck,
};
