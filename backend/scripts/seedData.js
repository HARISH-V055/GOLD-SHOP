/**
 * Seed script to create initial admin user and sample products
 * Run with: node scripts/seedData.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import GoldRate from '../models/GoldRate.js';

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jewelry_ecommerce');
    console.log('Connected to MongoDB');

    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@sudhajewelry.com' });
    if (!adminExists) {
      const admin = await User.create({
        name: 'Admin User',
        email: 'admin@sudhajewelry.com',
        password: 'admin123',
        role: 'admin',
        phone: '+91-1234567890'
      });
      console.log('Admin user created:', admin.email);
    } else {
      console.log('Admin user already exists');
    }

    // Create sample gold rates
    const rates = [
      { purity: '22K', ratePerGram: 6500, isActive: true },
      { purity: '18K', ratePerGram: 5317, isActive: true },
      { purity: '14K', ratePerGram: 4134, isActive: true },
      { purity: '24K', ratePerGram: 7091, isActive: true }
    ];

    await GoldRate.deleteMany({});
    await GoldRate.insertMany(rates);
    console.log('Gold rates created');

    // Create sample products
    const products = [
      {
        name: 'Classic Gold Ring',
        description: 'Elegant 22K gold ring with traditional design',
        category: 'Rings',
        metal: 'Gold',
        purity: '22K',
        weight: 5.5,
        makingCharges: 12,
        makingChargesType: 'percentage',
        stock: 10,
        images: [{ url: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=400', alt: 'Gold Ring' }]
      },
      {
        name: 'Diamond Necklace Set',
        description: 'Premium diamond necklace with matching earrings',
        category: 'Sets',
        metal: 'Diamond',
        purity: 'NA',
        weight: 15.2,
        makingCharges: 15,
        makingChargesType: 'percentage',
        stock: 5,
        images: [{ url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400', alt: 'Diamond Necklace' }]
      },
      {
        name: 'Gold Earrings',
        description: 'Beautiful 18K gold earrings with intricate design',
        category: 'Earrings',
        metal: 'Gold',
        purity: '18K',
        weight: 3.8,
        makingCharges: 10,
        makingChargesType: 'percentage',
        stock: 15,
        images: [{ url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400', alt: 'Gold Earrings' }]
      },
      {
        name: 'Gold Bracelet',
        description: 'Traditional gold bracelet with modern touch',
        category: 'Bracelets',
        metal: 'Gold',
        purity: '22K',
        weight: 12.5,
        makingCharges: 8,
        makingChargesType: 'percentage',
        stock: 8,
        images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400', alt: 'Gold Bracelet' }]
      }
    ];

    const existingProducts = await Product.countDocuments();
    if (existingProducts === 0) {
      await Product.insertMany(products);
      console.log('Sample products created');
    } else {
      console.log('Products already exist, skipping seed');
    }

    console.log('Seed data created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

