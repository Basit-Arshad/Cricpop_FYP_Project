# KAVARO — Modern Commerce Platform

<p align="center">
  <strong>A complete, full-stack menswear commerce experience built for high-conversion shopping and effortless administration.</strong>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/License-ISC-yellow">
</p>

> **KAVARO** turns a functional ecommerce catalog into a polished digital storefront. It combines an editorial fashion interface, secure customer accounts, variant-aware shopping, order processing, and a role-controlled administration suite in one deployable application.

---

## Highlights

- Editorial, mobile-first menswear storefront
- Product search, category filtering, stock filtering, sorting, and variant selection
- Secure registration and login with JWT authentication
- Persistent cart with quantity and variant management
- Checkout and order lifecycle management
- Customer order history and cancellation
- Simulated payment flow configurable through environment variables
- Admin dashboard for users, products, and orders
- Product soft deletion and variant-level inventory
- Session timeout and protected public/admin routes
- Responsive navigation, search, account menus, and storefront benefits

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | bcrypt, JSON Web Tokens |
| External Media | Pexels API integration |
| Package Management | npm |

## System Architecture

```text
Browser / React SPA
        |
        | REST API (JWT Bearer Authentication)
        v
Express 5 Server
        |
        +-- Auth & Session Management
        +-- Product Catalog
        +-- Variant-Aware Cart
        +-- Orders & Payments
        +-- Media Integration
        |
        v
MongoDB via Mongoose
```

## Project Structure

```text
KAVARO/
├── config/                 # MongoDB connection configuration
├── controllers/            # HTTP request handlers
├── ecommerce-frontend/     # React storefront and admin interface
│   ├── src/api/            # Axios configuration
│   ├── src/components/     # Shared UI components
│   └── src/pages/          # Public, customer, and admin pages
├── middlewares/            # Authentication and login protection
├── models/                 # Mongoose schemas
├── routes/                 # REST API route definitions
├── scripts/                # Database seeding utilities
├── services/               # Business and domain logic
├── utils/                  # Validation and response helpers
├── .env.example            # Environment variable template
└── index.js                # API server entry point
```

## Core Features

### Customer Experience

- Browse a curated menswear catalog
- Explore casual, smart casual, formal, streetwear, polo, and performance collections
- Select size and color combinations where variants are available
- Add products to a user-specific cart
- Review cart contents, update quantities, and remove items
- Place an order from the cart and track order status
- Cancel eligible orders and view order history

### Administration

- Create and update the product catalog
- Manage stock through product variants
- Review all orders and update fulfillment status
- View customer accounts and user status
- Activate or deactivate users
- Soft-delete products and users where applicable

## REST API Overview

| Domain | Base Path | Access |
|---|---|---|
| Authentication | `/api/auth` | Public / Protected |
| Products | `/api/products` | Public / Admin |
| Cart | `/api/cart` | Customer |
| Orders | `/api/orders` | Customer / Admin |
| Media | `/api/media` | Protected / Application |

### Selected Endpoints

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
DELETE /api/auth/logout

GET    /api/products
GET    /api/products/:id
POST   /api/products                 # Admin
PATCH  /api/products/:id             # Admin
DELETE /api/products/:id             # Admin

GET    /api/cart
POST   /api/cart
PATCH  /api/cart/:productId
DELETE /api/cart/:productId

POST   /api/orders
GET    /api/orders/my-orders
GET    /api/orders                   # Admin
PATCH  /api/orders/:id/status        # Admin
```

## Local Setup

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB local instance or MongoDB Atlas
- Optional Pexels API key for media routes

### 1. Clone the repository

```bash
git clone https://github.com/Basit-Arshad/Cricpop_FYP_Project.git
cd Cricpop_FYP_Project/Documents/Ecommerce_app
```

> The repository path may vary if the project is being used from a local checkout. Adjust `cd` to the directory containing `package.json`.

### 2. Configure the API

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env`:

```env
PORT=8000
FRONTEND_URL=http://localhost:5173
MONGODB_URL=mongodb://localhost:27017/kavaro_store
JWT_SECRET=use-a-long-random-secret-at-least-32-characters
PEXELS_API_KEY=your-pexels-api-key
PAYMENT_SIMULATION_ENABLED=false
```

Generate a strong local secret with Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Install dependencies

```bash
npm install
cd ecommerce-frontend
npm install
cd ..
```

### 4. Start MongoDB

Start your local MongoDB service or make sure `MONGODB_URL` points to an accessible MongoDB database.

### 5. Start the API

```bash
npm run dev
```

The API runs at `http://localhost:8000` by default.

### 6. Start the client

Open a second terminal:

```bash
cd ecommerce-frontend
npm run dev
```

Open `http://localhost:5173`.

## Seed the Menswear Catalog

Create an active admin account first, then run:

```bash
npm run seed:menswear
```

The seeding script creates or updates curated shirts, polos, T-shirts, streetwear, sportswear, and bundle products. It requires an existing active user with the `admin` role.

## Environment Variables

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | Backend port; defaults to `8000` |
| `FRONTEND_URL` | Yes in production | Allowed browser origin |
| `MONGODB_URL` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Signs authentication tokens |
| `PEXELS_API_KEY` | Optional | Enables Pexels media requests |
| `PAYMENT_SIMULATION_ENABLED` | Optional | Enables the simulated payment workflow |

The server refuses to start with the default placeholder JWT secret.

## Production Notes

- Set a unique, cryptographically secure `JWT_SECRET`
- Restrict `FRONTEND_URL` to the deployed frontend origin
- Use HTTPS for both frontend and backend
- Store environment variables in the hosting provider, never in source control
- Replace the simulated payment flow with a PCI-compliant payment provider for real transactions
- Configure MongoDB network access and database credentials securely
- Add platform-level rate limiting and monitoring when deploying publicly

## Available Scripts

### API

```bash
npm run dev             # Start API with nodemon
npm start               # Start API
npm run seed:menswear   # Seed/update catalog data
```

### Frontend

```bash
npm run dev             # Start Vite development server
npm run build           # Create production build
npm run lint            # Run Oxlint
npm run preview         # Preview production build
```

## Security

- Passwords are hashed before storage
- Protected routes require a valid bearer token
- Admin routes enforce role authorization
- Login attempts include server-side throttling middleware
- User sessions include timeout handling on the client
- CORS is limited to configured frontend origins

## Future Enhancements

- Real payment gateway integration
- Product reviews and ratings
- Wishlist and saved collections
- Email verification and password reset
- Advanced inventory forecasting
- Cloud image storage
- Automated tests and CI/CD deployment
- Internationalization and multi-currency support

## License

This project uses the ISC license.

---

**KAVARO** — designed for modern menswear, engineered for commerce.
