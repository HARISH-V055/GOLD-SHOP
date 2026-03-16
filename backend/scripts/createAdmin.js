/**
 * Script to create an admin user
 * Run with: node scripts/createAdmin.js
 * 
 * Usage:
 * node scripts/createAdmin.js admin@example.com admin123 "Admin Name"
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jewelry_ecommerce');
    console.log('Connected to MongoDB');

    // Get arguments from command line
    const email = process.argv[2] || 'admin@sudhajewelry.com';
    const password = process.argv[3] || 'admin123';
    const name = process.argv[4] || 'Admin User';

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log(`User with email ${email} already exists.`);
      console.log('Updating to admin role...');
      
      // Update existing user to admin
      existingUser.role = 'admin';
      existingUser.isActive = true;
      await existingUser.save();
      
      console.log(`✅ User ${email} is now an admin!`);
      console.log(`You can login with: ${email} / ${existingUser.password ? 'your existing password' : password}`);
    } else {
      // Create new admin user
      const admin = await User.create({
        name,
        email,
        password, // Will be hashed by pre-save hook
        role: 'admin',
        isActive: true,
        phone: '+91-1234567890'
      });
      
      console.log('✅ Admin user created successfully!');
      console.log(`Email: ${admin.email}`);
      console.log(`Password: ${password}`);
      console.log(`Role: ${admin.role}`);
      console.log('\nYou can now login with these credentials.');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

createAdmin();

