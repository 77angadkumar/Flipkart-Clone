# Bazaarly Ecommerce

A complete full-stack ecommerce app inspired by Flipkart without copying its brand assets or exact UI. It includes a Next.js 15 storefront, Express API, MongoDB schemas, JWT and Google login, Redux Toolkit state, Razorpay and Stripe payment flows, Cloudinary uploads, admin tools, Socket.io order updates, Redis-ready caching, seed data, API docs, and deployment notes.

## Tech Stack

- Frontend: Next.js 15, TypeScript, Tailwind CSS, Redux Toolkit
- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose
- Auth: JWT, Google OAuth
- Payments: Razorpay, Stripe
- Media: Cloudinary
- Realtime: Socket.io
- Cache and rate limiting: Redis-ready with memory fallback

## Install

```bash
npm install
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```

## MongoDB Setup

Local MongoDB:

```bash
mongod
```

Atlas:

1. Create a MongoDB Atlas cluster.
2. Add your IP address to network access.
3. Create a database user.
4. Put the connection string in `backend/.env` as `MONGODB_URI`.

Seed the database:

```bash
npm run seed
```

Seeded admin:

- Email: `admin@bazaarly.dev`
- Password: `Admin@12345`

Seeded user:

- Email: `rhea@example.com`
- Password: `User@12345`

## Run Locally

Backend:

```bash
npm run dev -w backend
```

Frontend:

```bash
npm run dev -w frontend
```

Both apps:

```bash
npm run dev
```

Default URLs:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- API docs: `http://localhost:5000/api/docs`

## Environment Files

Backend: [backend/.env.example](./backend/.env.example)

Frontend: [frontend/.env.example](./frontend/.env.example)

## Deployment

### Backend on Render

1. Create a new Render Web Service from this repository.
2. Root directory: `backend`
3. Build command: `npm install && npm run build`
4. Start command: `npm start`
5. Add environment variables from `backend/.env.example`.
6. Set `CLIENT_URL` to your Vercel frontend URL.
7. Set `MONGODB_URI` to Atlas.

### Frontend on Vercel

1. Import the repository in Vercel.
2. Root directory: `frontend`
3. Framework preset: Next.js
4. Add environment variables from `frontend/.env.example`.
5. Set `NEXT_PUBLIC_API_URL` to the Render backend URL.

## Notable Features

- Sticky responsive navbar with autocomplete search
- Hero carousel, categories, product rails, infinite product grid
- Product filters, sorting, details, reviews, recently viewed
- Cart, wishlist, coupons, address management, checkout and buy-now flow
- Razorpay order creation and Stripe Checkout session creation
- JWT auth, Google login endpoint, role-based authorization
- Google Identity Services button on login/signup when `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is configured
- Admin dashboard with product/category/user/order/coupon management, inventory, discounts, analytics
- Socket.io order status updates
- Email notifications with Nodemailer
- Cloudinary upload middleware
- Redis caching support with memory fallback
- PWA manifest, production service worker and SEO metadata

## Useful Routes

Storefront:

- `/`
- `/products`
- `/products/:slug`
- `/cart`
- `/checkout`
- `/wishlist`
- `/orders`
- `/profile`

Admin:

- `/admin`
- `/admin/products`
- `/admin/categories`
- `/admin/orders`
- `/admin/users`
- `/admin/coupons`

## Production Checklist

Before going live, set real values for:

- `JWT_SECRET`
- `MONGODB_URI`
- Google OAuth client IDs
- Razorpay keys
- Stripe keys
- Cloudinary credentials
- SMTP credentials
- `REDIS_URL` if using Redis in production

Then run:

```bash
npm run build
```
