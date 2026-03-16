# How to Login - Complete Guide

## Quick Steps to Login

### Step 1: Make Sure Servers Are Running

1. **Backend Server** (Terminal 1):
   ```bash
   cd backend
   npm run dev
   ```
   Should see: `Server running on port 5000` and `Connected to MongoDB`

2. **Frontend Server** (Terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```
   Should see: `Local: http://localhost:3000`

### Step 2: Access Login Page

1. Open your browser
2. Go to: **http://localhost:3000/login**
3. Or click the **"Login"** button in the top-right corner of the website

### Step 3: Login Options

## Option A: Use Default Admin Account (Recommended)

If you've run the seed script, use these credentials:

- **Email:** `admin@sudhajewelry.com`
- **Password:** `admin123`
- **Role:** Admin (full access to admin panel)

### To Create Admin Account (if not exists):

Run the seed script in the backend directory:
```bash
cd backend
npm run seed
```

This will create:
- Admin user with email: `admin@sudhajewelry.com`
- Password: `admin123`
- Sample products
- Gold rates

## Option B: Register a New Account

1. Go to: **http://localhost:3000/register**
2. Fill in the registration form:
   - Full Name
   - Email address
   - Phone Number (optional)
   - Password (minimum 6 characters)
   - Confirm Password
3. Click **"Create account"**
4. You'll be automatically logged in

### To Make Your Account Admin:

After registering, you need to manually change your role to admin in MongoDB:

**Using MongoDB Compass:**
1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Select database: `jewelry_ecommerce`
4. Go to `users` collection
5. Find your user document
6. Edit the `role` field from `customer` to `admin`
7. Save

**Using MongoDB Shell:**
```javascript
use jewelry_ecommerce
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```

## Option C: Create Admin Using Script (Recommended)

**⚠️ Important:** Don't insert users directly into MongoDB - the password won't be hashed!

Use the provided script instead:

```bash
cd backend
node scripts/createAdmin.js
```

This will create an admin user with:
- Email: `admin@sudhajewelry.com`
- Password: `admin123`

**Or create a custom admin:**
```bash
node scripts/createAdmin.js your-email@example.com your-password "Your Name"
```

**Or update existing user to admin:**
```bash
node scripts/createAdmin.js existing-email@example.com
```

## Option D: Create Admin via MongoDB (Manual - Advanced)

If you must create via MongoDB Compass, you need to hash the password first:

1. **Hash the password** using bcrypt (you can use an online bcrypt generator or Node.js):
   ```javascript
   // In Node.js console or script
   const bcrypt = require('bcryptjs');
   const hashed = bcrypt.hashSync('admin123', 10);
   console.log(hashed); // Copy this hash
   ```

2. **Insert in MongoDB Compass:**
   ```json
   {
     "name": "Admin User",
     "email": "admin@example.com",
     "password": "PASTE_HASHED_PASSWORD_HERE",
     "role": "admin",
     "isActive": true,
     "createdAt": new Date(),
     "updatedAt": new Date()
   }
   ```

**⚠️ Warning:** This method is error-prone. Use Option C (script) instead!

## Fix Existing User Password (If Inserted Directly)

If you already inserted a user directly into MongoDB and can't login:

**Option 1: Fix the password using script (Recommended)**
```bash
cd backend
node scripts/fixUserPassword.js admin@example.com admin123
```

This will properly hash the password so you can login.

**Option 2: Delete and recreate**
1. Delete the user from MongoDB Compass
2. Use the createAdmin script: `node scripts/createAdmin.js admin@example.com admin123`

**Option 3: Update password hash manually**
1. Generate a bcrypt hash (use online tool or Node.js)
2. In MongoDB Compass, update the user document
3. Replace the `password` field with the hashed value

## After Login

### For Regular Users:
- You'll be redirected to the home page
- You can browse products, add to cart, place orders
- Access your profile and orders

### For Admin Users:
- You'll see an **"Admin"** button (gold/yellow color) in the navbar (top-right)
- Click the **"Admin"** button to access the admin panel
- Or go directly to: **http://localhost:3000/admin/dashboard**
- You'll have access to:
  - **Dashboard** - Overview and statistics
  - **Products** - Manage all products
  - **Orders** - View and manage orders
  - **Users** - Manage user accounts
  - **Gold Rates** - Update gold prices

**Note:** The "Admin" button only appears when you're logged in as an admin or staff user.

## Troubleshooting

### "Invalid credentials" Error
- Double-check your email and password
- Make sure the account exists in MongoDB
- Check if account is active (`isActive: true`)

### "Cannot connect to server" Error
- Make sure backend server is running on port 5000
- Check if MongoDB is running
- Verify `.env` file has correct `MONGODB_URI`

### "User already exists" (when registering)
- The email is already registered
- Try logging in instead
- Or use a different email

### Can't Access Admin Panel
- Make sure your user role is set to `admin` in MongoDB
- Check the `users` collection in MongoDB Compass
- Logout and login again after changing role

## Quick Test

1. **Login as Admin:**
   - Email: `admin@sudhajewelry.com`
   - Password: `admin123`
   - Go to: `/admin/dashboard`

2. **Login as Customer:**
   - Register a new account
   - Or use any existing customer account
   - Access: `/profile` and `/orders`

## Security Note

⚠️ **Important:** The default admin password (`admin123`) is for development only. 

**For production:**
1. Change the admin password immediately
2. Use strong, unique passwords
3. Never commit `.env` files with real credentials
4. Consider implementing password reset functionality

