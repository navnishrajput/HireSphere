import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.model.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    const name = process.env.ADMIN_NAME || 'Platform Admin';
    const email = (process.env.ADMIN_EMAIL || 'admin@hiresphere.io').toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        existing.isActive = true;
        await existing.save();
        console.log(`Promoted existing user (${email}) to admin.`);
      } else {
        console.log(`Admin account already exists: ${email}`);
      }
    } else {
      await User.create({
        name,
        email,
        password,
        role: 'admin',
        isActive: true,
      });
      console.log(`Admin account seeded successfully: ${email}`);
    }
  } catch (error) {
    console.error('Failed to seed admin:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
