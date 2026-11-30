import User from '../models/User.model.js';

/**
 * Ensures at least one Admin account exists (or syncs the configured ADMIN_EMAIL account).
 * Safe to run automatically on server startup and via `npm run seed:admin`.
 * @param {{ resetPassword?: boolean }} options
 */
export const ensureAdminSeeded = async ({ resetPassword = false } = {}) => {
  const hasExplicitEnv = Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
  const name = (process.env.ADMIN_NAME || 'Platform Admin').trim();
  const email = (process.env.ADMIN_EMAIL || 'admin@hiresphere.io').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

  const existing = await User.findOne({ email }).select('+password');

  if (existing) {
    let changed = false;
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      changed = true;
    }
    if (!existing.isActive) {
      existing.isActive = true;
      changed = true;
    }
    if (resetPassword) {
      existing.password = password;
      changed = true;
    }
    if (changed) {
      await existing.save();
      console.log(`[AdminSeed] Updated admin account: ${email}`);
    } else {
      console.log(`[AdminSeed] Admin account ready: ${email}`);
    }
    return existing;
  }

  // On automatic startup without explicit ADMIN_* env vars, only seed if no admin exists yet
  if (!hasExplicitEnv && !resetPassword) {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount > 0) {
      return null;
    }
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
    isActive: true,
  });

  console.log(`[AdminSeed] Created admin account: ${email}`);
  return admin;
};
