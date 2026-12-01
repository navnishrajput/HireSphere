import User from '../models/User.model.js';

/**
 * Ensures an Admin account exists and syncs its role/status/password when configured via env or CLI.
 * Safe to run automatically on server startup and via `npm run seed:admin`.
 * @param {{ resetPassword?: boolean }} options
 */
export const ensureAdminSeeded = async ({ resetPassword = false } = {}) => {
  const hasEmailEnv = Boolean(process.env.ADMIN_EMAIL?.trim());
  const rawPasswordEnv = (process.env.ADMIN_PASSWORD || '').trim();
  const hasPasswordEnv = Boolean(rawPasswordEnv);
  const name = (process.env.ADMIN_NAME || 'Platform Admin').trim();
  const email = (process.env.ADMIN_EMAIL || 'admin@hiresphere.io').trim().toLowerCase();
  const password = rawPasswordEnv || 'ChangeMe123!';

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

    const hasValidBcryptHash =
      typeof existing.password === 'string' && existing.password.startsWith('$2');
    const passwordMatches = hasValidBcryptHash ? await existing.comparePassword(password) : false;

    if (resetPassword || hasPasswordEnv || !hasValidBcryptHash) {
      if (!passwordMatches) {
        existing.password = password;
        changed = true;
      }
    }

    if (changed) {
      await existing.save();
      console.log(
        `[AdminSeed] Updated admin account: ${email} (emailEnv=${hasEmailEnv}, passwordEnv=${hasPasswordEnv}, pwdLen=${password.length})`
      );
    } else {
      console.log(
        `[AdminSeed] Admin account ready: ${email} (emailEnv=${hasEmailEnv}, passwordEnv=${hasPasswordEnv}, pwdLen=${password.length}, matchesConfiguredPassword=${passwordMatches})`
      );
    }
    return existing;
  }

  if (!hasEmailEnv && !hasPasswordEnv && !resetPassword) {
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

  console.log(
    `[AdminSeed] Created admin account: ${email} (emailEnv=${hasEmailEnv}, passwordEnv=${hasPasswordEnv})`
  );
  return admin;
};
