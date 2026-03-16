# Sudha Jewelry - Premium E-Commerce Platform

A full-stack MERN (MongoDB, Express, React, Node.js) jewelry e-commerce application with premium design and comprehensive features.

## Features

### Frontend (React + Tailwind CSS)
- **Home Page**: Hero banner, featured collections, trust badges, category showcase
- **Product Catalog**: Category-based listing with advanced filters (category, metal, purity, price)
- **Product Details**: Comprehensive product information with price breakdown, QR codes
- **Shopping Cart**: Add, remove, update quantities
- **Checkout**: Secure checkout process with shipping address
- **User Authentication**: Login, registration, profile management
- **Order Management**: View orders, download invoices
- **Admin Dashboard**: Complete admin panel for managing products, orders, and gold rates
- **Responsive Design**: Mobile-first, premium UI with gold/white theme

### Backend (Node.js + Express)
- **RESTful APIs**: Complete API for products, users, orders, gold rates
- **JWT Authentication**: Secure authentication with role-based access (admin, staff, customer)
- **Price Calculation**: Server-side calculation with gold rates, making charges, GST
- **Order Management**: Complete order lifecycle management
- **PDF Invoice Generation**: Automatic invoice generation for orders
- **Security**: Rate limiting, input validation, helmet.js for security headers
- **QR/Barcode Support**: Product IDs ready for QR/barcode scanning

### Database (MongoDB)
- **Product Schema**: Name, category, metal, purity, weight, images, pricing
- **User Schema**: Authentication, roles, profile information
- **Order Schema**: Complete order tracking with items, totals, status
- **Gold Rate Schema**: Daily gold rate tracking

## Project Structure

```
SUDHA JEWELLARY/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   ├── utils/           # Utility functions (price calc, PDF gen, gold rates)
│   └── server.js        # Express server
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context (Auth, Cart)
│   │   └── utils/       # Utility functions
│   └── package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jewelry_ecommerce
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development

# Gold Rate API Keys (Optional - system works without them using free public APIs)
METALS_API_KEY=your_metals_api_key_here
GOLD_API_KEY=your_gold_api_key_here
```

4. Start the server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `GET /api/products/barcode/:productId` - Get product by productId (QR/barcode)
- `POST /api/products` - Create product (Admin/Staff)
- `PUT /api/products/:id` - Update product (Admin/Staff)
- `DELETE /api/products/:id` - Delete product (Admin)

### Users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/me` - Get current user (Protected)
- `PUT /api/users/me` - Update user profile (Protected)

### Orders
- `POST /api/orders` - Create new order (Protected)
- `GET /api/orders` - Get user's orders (Protected)
- `GET /api/orders/:id` - Get single order (Protected)
- `GET /api/orders/:id/invoice` - Download invoice PDF (Protected)
- `PUT /api/orders/:id/status` - Update order status (Admin/Staff)

### Gold Rates
- `GET /api/gold-rate` - Get current gold rates
- `POST /api/gold-rate/update` - Update gold rates (Admin/Staff)
- `POST /api/gold-rate/fetch-api` - Fetch rates from API (Admin)

### Admin
- `GET /api/admin/stats` - Get dashboard statistics (Admin/Staff)
- `GET /api/admin/orders` - Get all orders (Admin/Staff)
- `GET /api/admin/users` - Get all users (Admin)

## Default Admin Account

To create an admin account, you can either:
1. Register a new account and manually update the role in MongoDB:
```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

2. Or use MongoDB Compass/CLI to insert an admin user directly

## Features in Detail

### Price Calculation
- Base price calculated from gold rate × weight
- Making charges (percentage or fixed)
- GST (3% by default)
- Real-time price updates based on current gold rates

### QR/Barcode Support
- Each product has a unique `productId` (format: CAT-MET-XXXX)
- QR codes generated on product detail pages
- API endpoint for barcode scanning

### Invoice Generation
- PDF invoices generated automatically
- Includes order details, pricing breakdown, customer info
- Downloadable from order history

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- Input validation with express-validator
- Helmet.js for security headers
- CORS configuration

## Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- PDFKit (for invoice generation)
- QRCode (for QR code generation)

### Frontend
- React
- React Router
- Tailwind CSS
- Axios
- React Hot Toast
- QRCode React

## Development Notes

- **Gold Rate API**: Integrated with real gold rate APIs (metals-api.com, goldapi.io). The system automatically fetches live gold prices, converts to INR, and calculates rates for different purities (22K, 18K, 14K, 24K). Falls back to default rates if APIs are unavailable. Optional API keys can be added to `.env` for better rate limits.
- Images use placeholder URLs. Replace with actual product images.
- Payment processing is not implemented (demo only).
- All product data, text, and design are original.

## License

This project is created for educational/demonstration purposes.

## Support

For issues or questions, please refer to the code comments or create an issue in the repository.

