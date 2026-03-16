# Quick Start Guide

## Prerequisites
- Node.js (v16+)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

## Step 1: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
# Copy the content below to .env file:
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jewelry_ecommerce
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development

# Start MongoDB (if running locally)
# On Windows: Make sure MongoDB service is running
# On Mac/Linux: mongod

# Seed initial data (creates admin user and sample products)
npm run seed

# Start backend server
npm run dev
```

Backend will run on: http://localhost:5000

## Step 2: Frontend Setup

```bash
# Open a new terminal
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start frontend development server
npm run dev
```

Frontend will run on: http://localhost:3000

## Step 3: Access the Application

1. Open browser: http://localhost:3000
2. Register a new account or use admin credentials:
   - Email: admin@sudhajewelry.com
   - Password: admin123

## Default Admin Account

After running the seed script:
- Email: `admin@sudhajewelry.com`
- Password: `admin123`
- Role: `admin`

## Features to Test

### Customer Features
1. Browse products on home page
2. Filter products by category, metal, purity
3. View product details with price breakdown
4. Add products to cart
5. Checkout and place order
6. View order history
7. Download invoice PDF

### Admin Features
1. Login with admin credentials
2. Access admin dashboard
3. Add/Edit/Delete products
4. Update gold rates
5. View and manage orders
6. View statistics

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- For MongoDB Atlas, use connection string format:
  `mongodb+srv://username:password@cluster.mongodb.net/jewelry_ecommerce`

### Port Already in Use
- Backend: Change PORT in .env file
- Frontend: Vite will automatically use next available port

### CORS Errors
- Ensure backend is running on port 5000
- Check CORS configuration in backend/server.js

### Module Not Found
- Delete node_modules and package-lock.json
- Run `npm install` again

## Next Steps

1. Replace placeholder images with actual product images
2. Integrate real gold rate API (update `backend/utils/goldRateService.js`)
3. Add payment gateway integration
4. Configure production environment variables
5. Set up SSL certificates for production

## Support

Refer to main README.md for detailed documentation.

