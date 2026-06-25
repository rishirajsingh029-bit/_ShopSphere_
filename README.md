# ShopSphere – AI-Powered Multi-Vendor Marketplace

A full-stack e-commerce platform where multiple sellers can register, list products, and customers can shop with AI-powered recommendations, Razorpay payments, and real-time order tracking.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Vite, Tailwind CSS, Redux Toolkit, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Auth | JWT |
| Payments | Razorpay |
| Real-time | Socket.IO |
| Deployment | Vercel (Frontend), Render (Backend) |

## Features

- **Authentication** – Register, Login, Forgot Password, Email Verification, JWT, Roles (Customer/Seller/Admin)
- **Product Management** – CRUD, multi-image upload, stock & discounts
- **Advanced Search** – Filters, sorting, AI natural language search
- **Shopping Cart** – Add/remove, quantity, save for later
- **Wishlist** – Save products, move to cart
- **Checkout** – Address, tax, delivery charges, coupons
- **Razorpay** – UPI, Cards, Net Banking
- **Order Tracking** – Timeline UI with status updates
- **Seller Dashboard** – Revenue, orders, inventory, sales charts
- **Admin Dashboard** – Users, sellers, analytics
- **AI Features** – Recommendations, smart search, review summarizer
- **Real-time** – Socket.IO notifications & order updates
- **UI** – Dark/Light mode, responsive, animations, skeleton loaders, toasts

## Project Structure

```
shopsphere/
├── client/          # React frontend (Vite)
├── server/          # Express API
│   ├── models/      # MongoDB schemas
│   ├── controllers/ # Business logic
│   ├── routes/      # API routes
│   ├── middleware/  # Auth, upload, errors
│   └── utils/       # AI, email, helpers
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account
- (Optional) Razorpay, Cloudinary, SMTP credentials

### 1. Clone & Install

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and secrets
npm install

cd ../client
cp .env.example .env
npm install
```

### 2. Seed Database

```bash
cd server
npm run seed
```

**Demo Accounts:**
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shopsphere.com | admin123 |
| Seller | seller@shopsphere.com | seller123 |
| Customer | customer@shopsphere.com | customer123 |

### 3. Run Development

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/products | List products (filters) |
| GET | /api/ai/search?q=... | AI product search |
| GET | /api/ai/recommendations | Personalized recommendations |
| POST | /api/cart | Add to cart |
| POST | /api/orders | Create order |
| POST | /api/orders/verify-payment | Razorpay verification |
| GET | /api/seller/dashboard | Seller analytics |
| GET | /api/admin/dashboard | Admin analytics |

## Deployment

### Frontend (Vercel)
1. Push `client/` to GitHub
2. Import in Vercel, set root to `client`
3. Add env: `VITE_API_URL`, `VITE_SOCKET_URL`, `VITE_RAZORPAY_KEY`

### Backend (Render)
1. Push `server/` to GitHub
2. Create Web Service on Render
3. Set env vars from `.env.example`
4. Build: `npm install`, Start: `npm start`

### Database
Use MongoDB Atlas free tier. Whitelist Render/Vercel IPs or allow `0.0.0.0/0` for development.

## Environment Variables

See `server/.env.example` and `client/.env.example` for full list.

**Note:** Without Razorpay keys, checkout uses demo/mock payment mode. Without Cloudinary, placeholder images are used. Without SMTP, emails are logged to console.

## License

MIT – Built for learning and portfolio projects.
