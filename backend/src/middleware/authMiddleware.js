const { getFirebaseAuth } = require('../config/firebaseAdmin');
const { findUserByFirebaseUid } = require('../models/userModel');

/**
 * Verifies the Firebase ID token from the Authorization: Bearer <token> header.
 * Checks for revoked tokens (checkRevoked = true) and attaches decoded token to req.firebaseUser.
 */
const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header' });
  }

  const idToken = authHeader.split('Bearer ')[1]?.trim();
  if (!idToken) {
    return res.status(401).json({ error: 'Authentication token is required' });
  }

  try {
    const firebaseAuth = getFirebaseAuth();
    const decodedToken = await firebaseAuth.verifyIdToken(idToken, true);
    req.firebaseUser = decodedToken;
    return next();
  } catch (error) {
    console.error('Firebase token verification error:', error.code || error.message);
    if (error.code === 'auth/id-token-revoked') {
      return res.status(401).json({ error: 'Session has been revoked. Please sign in again.' });
    }
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }
    if (error.message && error.message.includes('Firebase Admin SDK is not configured')) {
      return res.status(503).json({ error: 'Authentication service is not configured on the server.' });
    }
    return res.status(401).json({ error: 'Invalid authentication token' });
  }
};

/**
 * Loads the authoritative user profile from PostgreSQL and attaches it to req.user.
 */
const loadUserProfile = async (req, res, next) => {
  try {
    const user = await findUserByFirebaseUid(req.firebaseUser.uid);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found. Please complete sign-in.' });
    }
    if (user.account_status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended.' });
    }
    req.user = user;
    return next();
  } catch (error) {
    return res.status(500).json({ error: 'Failed to load user profile' });
  }
};

/**
 * Enforces role-based access control using the PostgreSQL-stored role.
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for this resource' });
    }
    return next();
  };
};

exports.verifyFirebaseToken = verifyFirebaseToken;
exports.loadUserProfile = loadUserProfile;
exports.requireRole = requireRole;
