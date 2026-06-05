# NextCart - Modern E-Commerce Platform

NextCart is a high-performance, full-stack e-commerce application built with the Next.js 15 App Router. It features secure authentication, role-based access control, real-time inventory management, and a seamless shopping experience from product discovery to checkout.

##  Tech Stack
- **Framework:** [Next.js 16](https://nextjs.org/)
- **Database:** [Neon DB](https://neon.tech/) 
- **ORM:** [Drizzle ORM](https://orm.drizzle.team/)
- **Authentication:** Custom JWT-based Auth with Access & Refresh Token Rotation
- **Security:** Next.js 16 `proxy.ts` middleware with Centralized CSRF protection
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Validation:** [Zod](https://zod.dev/)

---

##  Security Hardening Implemented
- **Next.js 16 Proxy Middleware:** Centralized logic in `proxy.ts` to manage authentication, token rotation, and route protection at the network boundary.
- **CSRF Protection:** Strict **Origin vs. Host** validation for all state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) within the middleware.
- **Secure Hashing:** Enhanced password security using **600,000 PBKDF2 iterations** (OWASP standard).
- **Hardened JWT:** Strict environment variable enforcement with no insecure fallbacks for `JWT_SECRET`.
- **RBAC Enforcement:** Centralized role-based access control for both UI routes and API endpoints.

---

##  Features Implemented
- **Secure Auth:** Multi-token rotation system (15m Access Token, 24h Refresh Token) with secure HTTP-only cookies.
- **RBAC:** Strict Role-Based Access Control for Admin and User roles.
- **Product Management:** Full CRUD operations for products via Admin Dashboard.
- **Interactive Cart:** Real-time quantity updates and item management.
- **Atomic Checkout:** Database-driven checkout system with integrated inventory management and stock validation.
- **Order History:** Dynamic order tracking for both customers (personal) and admins (global).
- **Responsive UI:** Fully mobile-responsive design with modern aesthetics.

---

##  How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd next-ecommerce
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up Environment Variables:**
   Create a `.env.local` file in the root directory (see [Environment Variables](#-environment-variables-required)).

4. **Prepare the Database:**
   ```bash
   npx drizzle-kit push
   ```

5. **Run the development server:**
   ```bash
   pnpm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## Environment Variables Required

Create a `.env.local` file and add the following:

```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
JWT_SECRET=your_super_secret_random_key_here
```

---
## To Hit Admin Route 
- `/admin`- Make Sure User Must be admin , you have to  do it manually from db, change it from user to admin 
---

##  Routes & Pages
- `/` - Home (Featured Products & Benefits)
- `/products` - Product Listing (**ISR Enabled**)
- `/products/[id]` - Product Details
- `/cart` - Shopping Cart Management
- `/orders` - Order History (Dynamic User/Admin views)
- `/profile` - User Account Details
- `/login` & `/register` - Authentication
- `/admin` - Dashboard Overview
- `/admin/products` - Inventory Management
- `/about` - Company Information (**SSG Enabled**)
- `404` - Custom Not Found Page (Automatic)

---

##  API Routes
- `POST /api/auth` - Register, Login, and Logout actions.
- `GET /api/cart` - Retrieve current user's cart.
- `POST /api/cart` - Add items to cart.
- `PATCH /api/cart/[id]` - Update cart item quantities.
- `DELETE /api/cart/[id]` - Remove items from cart.
- `POST /api/checkout` - Atomic transaction for order placement and stock decrement.
- `GET /api/products` - Fetch product catalog.

---

## Server Actions
Implemented in `lib/actions.ts` using the `"use server"` directive:
- `deleteProductAction(id)` - Securely deletes a product and triggers on-demand revalidation.
- `updateStockAction(id, newStock)` - Updates inventory levels and refreshes relevant routes.
- `updateOrderStatusAction(orderId, status)` - (Admin) Update order status (Pending, Shipped, etc.) with instant UI refresh.
- `updateProfileAction(data)` - Update the current user's name or profile icon.
- `addToCartAction(productId, quantity)` - Securely adds items to the user's cart directly from any component.
- `toggleAdminRoleAction(userId, role)` - (Admin) Promote or demote users to/from admin status.
- `bulkDeleteProductsAction(ids)` - (Admin) Efficiently delete multiple products in a single transaction.

**Difference between API Routes & Server Actions in this project:**
- **API Routes:** Used for standard data operations and external integrations where a REST interface is preferred.
- **Server Actions:** Used for direct UI interactions in the Admin panel to take advantage of automatic CSRF protection and deep integration with the Next.js Cache (revalidatePath).

---

## Rendering Strategies Used
- **SSR (Server-Side Rendering):** Used for `/orders`, `/cart`, and `/admin` to ensure users always see the latest personal/secure data.
- **SSG (Static Site Generation):** Used for `/about` to pre-render the page at build time for maximum performance.
- **ISR (Incremental Static Regeneration):** Used for `/products` (`revalidate = 60`) to serve static content that refreshes in the background every minute, plus on-demand revalidation when products are modified.

---

## Topics Covered in Class

This project serves as a comprehensive implementation of the modern Next.js App Router features:

### 1. App Router Architecture
- **Modern `app/` directory:** Utilizing the standard directory structure for nested routing, layouts, and specialized files.

### 2. Routing Patterns
- **Dynamic Routes (`[id]`):** Implemented in `app/products/[id]/page.tsx` and `app/api/products/[id]/route.ts` to handle variable data based on URL parameters.
- **Route Groups (`(auth)`):** Used to logically group authentication-related routes (`/login`, `/register`) without affecting the clean URL structure.

- **Catch-All-Routes(`[...routes]`):** --> Not implimented in this project, used when you don't know how many URL segments may come after a path.

example: app/docs/[...slug]/page.tsx
Works:/docs/react
/docs/react/hooks

Fails:/docs

- **Optional Catch-all Route [[...slug]]:** --> Not implimented in this project, used when you don't know how many URL segments may come after a path.

example: app/docs/[...slug]/page.tsx
Works:/docs/react
/docs/react/hooks

/docs this will also work in Optional Catch-all Route

### 3. Special File Conventions
- **Layouts (`layout.tsx`):** Used for persistent UI components. `app/layout.tsx` handles the main site shell, while `app/admin/layout.tsx` provides a specific sidebar for the admin dashboard.
- **Metadata API:** Used for SEO and page-specific titles.
- **Programmatic Navigation:** Using `notFound()` from `next/navigation` for robust error handling in dynamic routes.

### 4. Rendering Paradigms
- **Server Components (Default):** Used for the majority of the application to perform data fetching directly on the server, reducing client-side bundle size.
- **Client Components (`"use client"`):** Employed for interactive elements such as the shopping cart buttons (`ProductDetailClient.tsx`), navigation toggles (`Navbar.tsx`), and authentication forms.

### 5. Data Fetching & Mutations
- **Server Actions (`"use server"`):** Implemented in `lib/actions.ts` for secure, server-side mutations like deleting products, benefiting from automatic CSRF protection.
- **Route Handlers / API Routes:** Standard REST endpoints in `app/api/` used for cart management and checkout logic.

### 6. Database Integration
- **Drizzle ORM:** A modern, type-safe ORM used for all database interactions (CRUD).
- **PostgreSQL (Neon):** Serverless database integration for reliable data storage.

### 7. Styling
- **Tailwind CSS v4:** Leveraging the latest Tailwind version for utility-first styling, ensuring a fast and responsive UI.

---

## Assumptions & Limitations
- **Payment Gateway:** Currently simulates a successful payment during checkout; real Stripe/PayPal integration is not included.
- **Images:** Relies on remote URL patterns; ensure `next.config.ts` is updated if using new image hosts.
- **Stock:** Stock levels are managed at the product level; variant-level stock (e.g., Size/Color) is a planned future enhancement.
