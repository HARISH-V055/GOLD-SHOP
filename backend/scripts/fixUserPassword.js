/**
 * Script to fix a user's password (hash it properly)
 * Use this if you inserted a user directly into MongoDB
 * 
 * Usage:
 * node scripts/fixUserPassword.js user-email@example.com new-password
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const fixPassword = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jewelry_ecommerce');
    console.log('Connected to MongoDB');

    // Get arguments from command line
    const email = process.argv[2];
    const newPassword = process.argv[3];

    if (!email) {
      console.error('❌ Error: Email is required');
      console.log('Usage: node scripts/fixUserPassword.js email@example.com new-password');
      process.exit(1);
    }

    if (!newPassword) {
      console.error('❌ Error: Password is required');
      console.log('Usage: node scripts/fixUserPassword.js email@example.com new-password');
      process.exit(1);
    }

    // Find the user
    const user = await User.findOne({ email });
    if (!user) {
      console.error(`❌ User with email ${email} not found`);
      process.exit(1);
    }

    // Update password - this will trigger the pre-save hook to hash it
    user.password = newPassword;
    await user.save();

    console.log('✅ Password updated and hashed successfully!');
    console.log(`Email: ${user.email}`);
    console.log(`New Password: ${newPassword}`);
    console.log('\nYou can now login with these credentials.');

    process.exit(0);
  } catch (error) {
    console.error('Error fixing password:', error);
    process.exit(1);
  }
};

fixPassword();

