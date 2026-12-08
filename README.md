# Vijaya Furnishers

A furniture storefront built with React and Vite, backed by an Express REST API and PostgreSQL. The backend supports product catalog management, customer accounts, carts, wishlists, checkout, orders, reviews, and admin operations.

## Stack

- Frontend: React 18, React Router, Tailwind CSS, Axios, Zustand
- Backend: Node.js, Express, Prisma ORM, PostgreSQL
- Product photos: Cloudinary file storage; PostgreSQL stores the image URLs
- Authentication: JWT access/refresh tokens in httpOnly cookies

## Requirements

- Node.js 18 or newer
- npm
- PostgreSQL (local installation)

## Setup

1. Install PostgreSQL and create an empty database named `vijaya_furnishers` (for example, in pgAdmin).
2. Configure `.env` in the repository root. If it does not exist, copy `.env.example` to `.env`; if you already have one, keep it and add/update the settings below. Set `DATABASE_URL` to your PostgreSQL connection string, for example:

   ```text
   postgresql://postgres:YOUR_PASSWORD@localhost:5432/vijaya_furnishers?schema=public
   ```

   URL-encode special characters in the database password. Set `JWT_SECRET` and `JWT_REFRESH_SECRET` to different, long random values. Do not commit or share `.env`.

3. Install dependencies:

   ```powershell
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

4. Create the database tables and generate the Prisma client:

   ```powershell
   npm run db:migrate
   ```

   This applies the checked-in initial migration to the empty database. Later schema changes should be made in `server/prisma/schema.prisma` and recorded in a new Prisma migration.

5. Start both development servers from the repository root:

   ```powershell
   npm run dev
   ```

   Or start them separately:

   ```powershell
   npm run server
   npm run client
   ```

- Storefront: http://localhost:5173
- API base URL: http://localhost:5000/api/v1
- Health check: http://localhost:5000/api/v1/health
- Interactive API docs: http://localhost:5000/api-docs

The API starts listening only after connecting to PostgreSQL. The health endpoint reports whether the database connection is ready. `client/.env.example` documents the optional `VITE_API_URL` setting.

This setup creates a fresh PostgreSQL database; it does not migrate existing MongoDB/Atlas data. Accounts, products, and orders from the former database will need to be created again.

## Administrator account

Register through the storefront first. Then set `SEED_ADMIN_EMAIL` in the root `.env` to that account's email and run:

```powershell
npm run admin:bootstrap
```

This promotes the existing account without changing its password. Sign out and sign back in after promotion.

## Products and photos

Create products from the admin product management page. Product photos are uploaded to Cloudinary, and their secure URLs are saved with the product in PostgreSQL. To enable uploads, set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the root `.env`, then restart the backend. Image URLs can also be supplied directly when creating products.

Prices are entered and displayed in Nepalese rupees (NPR). Checkout adds a flat NPR 150 delivery charge and 13% VAT. Existing product/order amounts are not automatically converted when changing the display currency; verify or update test data before publishing. Checkout currently supports cash on delivery. A card/UPI payment provider is not configured.

## API overview

All API routes are prefixed with `/api/v1`. The full interactive reference is available at `/api-docs`.

| Area     | Routes                                                                                                                                                                                                                       |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth     | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PUT /auth/profile`, `PUT /auth/change-password`, `POST /auth/refresh`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token`     |
| Products | `GET /products`, `GET /products/featured`, `GET /products/categories`, `GET /products/:idOrSlug`, `GET /products/:id/related`; admin: `POST /products`, `PUT /products/:id`, `DELETE /products/:id`, `POST /products/upload` |
| Cart     | `GET /cart`, `POST /cart`, `PUT /cart/:itemId`, `DELETE /cart/:itemId`, `DELETE /cart`                                                                                                                                       |
| Wishlist | `GET /wishlist`, `GET /wishlist/:productId/check`, `POST /wishlist/:productId`, `DELETE /wishlist/:productId`, `DELETE /wishlist`                                                                                            |
| Orders   | `GET /orders`, `POST /orders`, `GET /orders/:id`, `PUT /orders/:id/cancel`; admin: `GET /admin/orders`, `PUT /admin/orders/:id/status`                                                                                       |
| Users    | `GET /users/addresses`, `POST /users/addresses`, `PUT /users/addresses/:id`, `DELETE /users/addresses/:id`; admin: `GET /admin/users`, `PUT /admin/users/:id/role`, `DELETE /admin/users/:id`                                |
| Other    | `GET/POST /reviews/products/:productId`, `POST /promo/validate`, `POST /contact`, `POST /newsletter`; admin routes for stats, messages, and promo codes                                                                      |

Protected routes use the access-token cookie. Admin routes require the `admin` role.

## Build and checks

```powershell
npm run build
npm run lint
```

# Furniture-Website
