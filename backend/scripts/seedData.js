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

    // Helper function to generate product ID
    const generateProductId = (category, metal) => {
      const categoryCode = category.substring(0, 3).toUpperCase();
      const metalCode = metal.substring(0, 2).toUpperCase();
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      return `${categoryCode}-${metalCode}-${randomNum}`;
    };

    // Create sample products for checkout demo
    const products = [
      {
        productId: generateProductId('Rings', 'Gold'),
        name: 'Classic Gold Ring',
        description: 'Elegant 22K gold ring with traditional design. Perfect for daily wear and special occasions.',
        category: 'Rings',
        metal: 'Gold',
        purity: '22K',
        weight: 5.5,
        makingCharges: 12,
        makingChargesType: 'percentage',
        stock: 10,
        occasion: 'Daily Wear',
        style: 'Traditional',
        badges: ['Bestseller', 'New'],
        images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600', alt: 'Gold Ring' }]
      },
      {
        productId: generateProductId('Sets', 'Diamond'),
        name: 'Diamond Necklace Set',
        description: 'Premium diamond necklace with matching earrings. Exquisite craftsmanship for special occasions.',
        category: 'Sets',
        metal: 'Diamond',
        purity: 'NA',
        weight: 15.2,
        makingCharges: 15,
        makingChargesType: 'percentage',
        stock: 5,
        occasion: 'Bridal',
        style: 'Statement',
        badges: ['Premium', 'Limited Stock'],
        images: [{ url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600', alt: 'Diamond Necklace' }]
      },
      {
        productId: generateProductId('Earrings', 'Gold'),
        name: 'Gold Earrings',
        description: 'Beautiful 18K gold earrings with intricate design. Lightweight and comfortable for all-day wear.',
        category: 'Earrings',
        metal: 'Gold',
        purity: '18K',
        weight: 3.8,
        makingCharges: 10,
        makingChargesType: 'percentage',
        stock: 15,
        occasion: 'Office',
        style: 'Minimal',
        badges: ['New'],
        images: [{ url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600', alt: 'Gold Earrings' }]
      },
      {
        productId: generateProductId('Bracelets', 'Gold'),
        name: 'Gold Bracelet',
        description: 'Traditional gold bracelet with modern touch. Handcrafted with attention to detail.',
        category: 'Bracelets',
        metal: 'Gold',
        purity: '22K',
        weight: 12.5,
        makingCharges: 8,
        makingChargesType: 'percentage',
        stock: 8,
        occasion: 'Festive',
        style: 'Contemporary',
        badges: ['Bestseller'],
        images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600', alt: 'Gold Bracelet' }]
      },
      {
        productId: generateProductId('Necklaces', 'Gold'),
        name: 'Elegant Gold Necklace',
        description: 'Stunning 22K gold necklace with intricate patterns. Perfect for weddings and celebrations.',
        category: 'Necklaces',
        metal: 'Gold',
        purity: '22K',
        weight: 18.5,
        makingCharges: 14,
        makingChargesType: 'percentage',
        stock: 6,
        occasion: 'Bridal',
        style: 'Heritage',
        badges: ['Premium'],
        images: [{ url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600', alt: 'Gold Necklace' }]
      },
      {
        productId: generateProductId('Bangles', 'Gold'),
        name: 'Gold Bangles Set',
        description: 'Set of four traditional gold bangles. Classic design that never goes out of style.',
        category: 'Bangles',
        metal: 'Gold',
        purity: '22K',
        weight: 25.0,
        makingCharges: 10,
        makingChargesType: 'percentage',
        stock: 12,
        occasion: 'Festive',
        style: 'Traditional',
        badges: ['Bestseller'],
        images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600', alt: 'Gold Bangles' }]
      },
      {
        productId: generateProductId('Pendants', 'Gold'),
        name: 'Gold Pendant',
        description: 'Beautiful 22K gold pendant with intricate design. Comes with matching chain.',
        category: 'Pendants',
        metal: 'Gold',
        purity: '22K',
        weight: 8.2,
        makingCharges: 11,
        makingChargesType: 'percentage',
        stock: 9,
        occasion: 'Daily Wear',
        style: 'Contemporary',
        badges: ['New'],
        images: [{ url: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600', alt: 'Gold Pendant' }]
      },
      {
        productId: generateProductId('Chains', 'Gold'),
        name: 'Gold Chain',
        description: 'Classic 22K gold chain. Versatile piece that complements any jewelry collection.',
        category: 'Chains',
        metal: 'Gold',
        purity: '22K',
        weight: 10.5,
        makingCharges: 9,
        makingChargesType: 'percentage',
        stock: 7,
        occasion: 'Daily Wear',
        style: 'Minimal',
        badges: ['Bestseller'],
        images: [{ url: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600', alt: 'Gold Chain' }]
      },
      {
        productId: generateProductId('Rings', 'Silver'),
        name: 'Silver Ring',
        description: 'Elegant 925 silver ring with modern design. Perfect for everyday elegance.',
        category: 'Rings',
        metal: 'Silver',
        purity: '925',
        weight: 4.2,
        makingCharges: 500,
        makingChargesType: 'fixed',
        stock: 20,
        occasion: 'Casual',
        style: 'Minimal',
        badges: ['New'],
        images: [{ url: 'https://images.unsplash.com/photo-1611955167811-4711904bb9f0?w=600', alt: 'Silver Ring' }]
      },
      {
        productId: generateProductId('Rings', 'Platinum'),
        name: 'Platinum Ring',
        description: 'Premium platinum ring with diamond accents. Timeless elegance for special moments.',
        category: 'Rings',
        metal: 'Platinum',
        purity: '999',
        weight: 6.8,
        makingCharges: 18,
        makingChargesType: 'percentage',
        stock: 4,
        occasion: 'Bridal',
        style: 'Contemporary',
        badges: ['Premium', 'Limited Stock'],
        images: [{ url: 'https://images.unsplash.com/photo-1611955167811-4711904bb9f0?w=600', alt: 'Platinum Ring' }]
      }
    ];

    // Delete existing products and create fresh ones for demo
    await Product.deleteMany({});
    
    // Use create() instead of insertMany() to trigger pre-save hooks
    for (const product of products) {
      await Product.create(product);
    }
    
    console.log(`✅ Created ${products.length} sample products for checkout demo`);

    console.log('Seed data created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

