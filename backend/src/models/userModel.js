const { pool } = require('../config/db');

const findUserByFirebaseUid = async (firebaseUid) => {
  const { rows } = await pool.query(
    'SELECT id, firebase_uid, name, email, role, account_status, auth_provider, created_at, updated_at FROM users WHERE firebase_uid = $1',
    [firebaseUid]
  );
  return rows[0] || null;
};

const findUserByEmail = async (email) => {
  const { rows } = await pool.query(
    'SELECT id, firebase_uid, name, email, role, account_status, auth_provider, created_at, updated_at FROM users WHERE LOWER(email) = LOWER($1)',
    [email]
  );
  return rows[0] || null;
};

/**
 * Create or retrieve a user profile after Firebase token verification.
 * Never trusts frontend-supplied roles: new users always start as 'student'.
 * If a new user requests teacher onboarding, account_status is set to 'pending_teacher'
 * until an admin approves the role upgrade.
 */
const findOrCreateUser = async ({
  firebaseUid,
  name,
  email,
  authProvider,
  requestedTeacherOnboarding = false,
}) => {
  const existingByUid = await findUserByFirebaseUid(firebaseUid);
  if (existingByUid) {
    return { user: existingByUid, isNew: false };
  }

  const existingByEmail = await findUserByEmail(email);
  if (existingByEmail) {
    // Link Firebase UID if email already exists (prevents duplicate profiles)
    const { rows } = await pool.query(
      `UPDATE users
       SET firebase_uid = $1,
           auth_provider = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, firebase_uid, name, email, role, account_status, auth_provider, created_at, updated_at`,
      [firebaseUid, authProvider, existingByEmail.id]
    );
    return { user: rows[0], isNew: false };
  }

  const accountStatus = requestedTeacherOnboarding ? 'pending_teacher' : 'active';
  const safeName = name && name.trim() ? name.trim() : email.split('@')[0];

  const { rows } = await pool.query(
    `INSERT INTO users (firebase_uid, name, email, role, account_status, auth_provider)
     VALUES ($1, $2, LOWER($3), 'student', $4, $5)
     RETURNING id, firebase_uid, name, email, role, account_status, auth_provider, created_at, updated_at`,
    [firebaseUid, safeName, email, accountStatus, authProvider]
  );

  return { user: rows[0], isNew: true };
};

module.exports = {
  findUserByFirebaseUid,
  findUserByEmail,
  findOrCreateUser,
};
