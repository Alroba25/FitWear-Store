# FitWear – Backend Audit & Frontend Integration Contract

> **Phase 13.1 Deliverable** — Source-verified audit of `Backend/` (Express 5 + MongoDB/Mongoose + Zod + HttpOnly JWT Cookies) and `Frontend/` (Next.js 16 App Router + TypeScript + Tailwind CSS v4).  
> **Zero assumptions**: Every endpoint, field, status code, and behavior below is documented directly from inspected source code. No secrets or environment values are included.

---

## 1. Backend Architecture Overview

- **Runtime & Frameworks**: Node.js, Express `5.3.0`, Mongoose `9.13.4`, Zod `4.6.7`, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `cors`, `helmet`, `morgan`, `multer` (memory storage), `cloudinary`.
- **Entry Point**: `Backend/src/server.js` loads `dotenv`, calls `connectDB()` (`Backend/src/config/database.js`), and listens on `process.env.PORT || 5000`.
- **Express Setup (`Backend/src/app.js`)**:
  - `helmet()` security headers
  - `cors({ origin: process.env.CLIENT_URL, credentials: true })`
  - `express.json()`, `express.urlencoded({ extended: true })`, `cookieParser()`
  - `morgan('dev')` in development
  - Health endpoint: `GET /api/health`
  - **Root-mounted business routes (no `/api` prefix)**:
    - `/` → `auth.routes.js`
    - `/categories` → `category.routes.js`
    - `/products` → `product.routes.js`
    - `/cart` → `cart.routes.js`
    - `/shipping` → `shipping.routes.js`
    - `/orders` → `order.routes.js`
  - Global JSON parse & unhandled error middleware (`400 Invalid JSON payload`, `500 Internal server error`).
- **Middlewares**:
  - `auth.middleware.js` (`authenticate`): Reads `req.cookies.token`, verifies JWT with `JWT_SECRET`, loads `User` (`-password`), rejects missing/expired/invalid tokens (`401`) and deactivated accounts (`403`), attaches `req.user`.
  - `role.middleware.js` (`authorizeRoles(...roles)`): Checks `allowedRoles.includes(req.user.role)` (`401`/`403`).
  - `upload.middleware.js` (`uploadProductImages`): Multer memory upload for field `images` (max 5 files, max 5 MB each, JPEG/PNG/WebP only), uploaded to Cloudinary in `product.service.js`.
- **Error Response Contract**:
  - Operational error: `{ "success": false, "message": "..." }`
  - Zod validation error (`400`): `{ "success": false, "message": "Validation failed", "errors": [{ "field": "...", "message": "..." }] }`

---

## 2. Actual API Endpoint Inventory (38 Endpoints)

### 2.1 Health (1)
- `GET /api/health` — Public. Returns `200 { success: true, message: "FitWear API is running!" }`.

### 2.2 Authentication (4) — Mounted at `/`
| Method | Route | Auth | Request Body | Success Response | Error Codes |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/register` | Public | `{ name, email, password, phone }` | `201 { success: true, message, data: { user } }` *(does NOT set auth cookie)* | `400` validation, `409` email exists |
| `POST` | `/login` | Public | `{ email, password }` | `200 { success: true, message, data: { user } }` + sets HttpOnly cookie `token` | `400` validation, `401` invalid credentials, `403` deactivated |
| `POST` | `/logout` | Public | None | `200 { success: true, message }` + clears cookie `token` | — |
| `GET` | `/me` | Cookie (`authenticate`) | None | `200 { success: true, data: { user } }` | `401` unauthenticated/expired, `403` deactivated |

### 2.3 Categories (5) — Mounted at `/categories`
| Method | Route | Auth | Query / Body | Success Response |
| --- | --- | --- | --- | --- |
| `GET` | `/categories` | Public *(Admin if `includeInactive=true`)* | Query: `parentCategory` (`"null"` or ObjectId), `includeInactive` (`"true"\|"false"`) | `200 { success: true, count, data: { categories } }` |
| `GET` | `/categories/:id` | Public *(Admin if `includeInactive=true`)* | Param: `id` (MongoDB ObjectId only) | `200 { success: true, data: { category } }` |
| `POST` | `/categories` | Admin | Body: `{ name, description?, image?, parentCategory?, isActive?, sortOrder? }` *(slug auto-generated)* | `201 { success: true, message, data: { category } }` |
| `PATCH` | `/categories/:id` | Admin | Body: partial `{ name, description, image, parentCategory, isActive, sortOrder }` | `200 { success: true, message, data: { category } }` |
| `DELETE` | `/categories/:id` | Admin | — *(blocks `409` if child categories or referencing products exist)* | `200 { success: true, message, data: { category } }` |

### 2.4 Products (8) — Mounted at `/products`
| Method | Route | Auth | Query / Body | Success Response |
| --- | --- | --- | --- | --- |
| `GET` | `/products` | Public *(Admin if `includeInactive=true`)* | Query: `page`, `limit` (max 100), `search`, `category` (ObjectId), `isFeatured` (`"true"\|"false"`), `minPrice`, `maxPrice`, `size`, `color`, `sort` (`newest\|oldest\|price_asc\|price_desc`), `includeInactive` | `200 { success: true, count, pagination: { total, page, limit, totalPages }, data: { products } }` |
| `GET` | `/products/:id` | Public *(Admin if `includeInactive=true`)* | Param: `id` (MongoDB ObjectId only) | `200 { success: true, data: { product } }` |
| `POST` | `/products` | Admin | Body: `{ name, description, category (ObjectId), images?, variants: [{ size, color, colorCode?, price, stock, sku }], discount?, isFeatured?, isActive? }` | `201 { success: true, message, data: { product } }` |
| `PATCH` | `/products/:id` | Admin | Body: partial product fields | `200 { success: true, message, data: { product } }` |
| `PATCH` | `/products/:id/status` | Admin | Body: `{ isActive: boolean }` | `200 { success: true, message, data: { product } }` |
| `POST` | `/products/:id/images` | Admin | `multipart/form-data`: `images` (1–5 files, ≤ 5 MB, JPEG/PNG/WebP), optional `alt` | `200 { success: true, message, data: { product } }` |
| `DELETE` | `/products/:id/images/:imageId` | Admin | Params: `id`, `imageId` (ObjectIds) — deletes from Cloudinary + DB | `200 { success: true, message, data: { product } }` |
| `DELETE` | `/products/:id` | Admin | — *(blocks `409` if referenced by existing orders)* | `200 { success: true, message, data: { product } }` |

### 2.5 Cart (5) — Mounted at `/cart` *(All require `authenticate`)*
| Method | Route | Auth | Request Body | Success Response |
| --- | --- | --- | --- | --- |
| `GET` | `/cart` | Authenticated | None | `200 { success: true, data: { cart: { items, summary } } }` |
| `POST` | `/cart/items` | Authenticated | `{ productId, variantId, quantity }` *(ObjectIds + int ≥ 1)* | `200 { success: true, message, data: { cart } }` |
| `PATCH` | `/cart/items/:itemId` | Authenticated | `{ quantity }` *(int ≥ 1, validated against variant stock)* | `200 { success: true, message, data: { cart } }` |
| `DELETE` | `/cart/items/:itemId` | Authenticated | None | `200 { success: true, message, data: { cart } }` |
| `DELETE` | `/cart` | Authenticated | None | `200 { success: true, message, data: { cart } }` |

### 2.6 Shipping Zones (5) — Mounted at `/shipping`
| Method | Route | Auth | Request Body / Query | Success Response |
| --- | --- | --- | --- | --- |
| `GET` | `/shipping` | Public *(Admin if `includeInactive=true`)* | Query: `includeInactive` | `200 { success: true, count, data: { shippingZones } }` |
| `GET` | `/shipping/:id` | Public *(Admin if `includeInactive=true`)* | Param: `id` (ObjectId) | `200 { success: true, data: { shippingZone } }` |
| `POST` | `/shipping` | Admin | `{ governorate, shippingCost, estimatedDelivery, isActive? }` | `201 { success: true, message, data: { shippingZone } }` |
| `PATCH` | `/shipping/:id` | Admin | Partial shipping zone fields | `200 { success: true, message, data: { shippingZone } }` |
| `DELETE` | `/shipping/:id` | Admin | — *(blocks `409` if referenced by orders)* | `200 { success: true, message, data: { shippingZone } }` |

### 2.7 Orders (10) — Mounted at `/orders` *(All require `authenticate`)*
| Method | Route | Auth | Request Body / Query | Success Response & Behavior |
| --- | --- | --- | --- | --- |
| `POST` | `/orders` | Authenticated | `{ shippingZoneId, shippingAddress: { fullName, phone, governorate, city, street, building, apartment?, additionalDetails? } }` | `201 { success: true, message, data: { order } }`. MongoDB transaction: validates cart/stock, snapshots prices & shipping cost, creates `pending` order (`inventoryDeducted: false`), clears cart. |
| `GET` | `/orders/my-orders` | Authenticated | Query: `page`, `limit`, `status` | `200 { success: true, count, pagination, data: { orders } }` |
| `GET` | `/orders` | Admin | Query: `page`, `limit`, `status` | `200 { success: true, count, pagination, data: { orders } }` *(populates `user`)* |
| `GET` | `/orders/:id` | Owner or Admin | Param: `id` (ObjectId) | `200 { success: true, data: { order } }` |
| `PATCH` | `/orders/:id/cancel` | Owner (`pending` only) or Admin (`pending\|approved`) | Optional `{ cancellationReason? }` | `200 { success: true, message, data: { order } }`. If `approved`, atomically restores variant stock in a MongoDB transaction (`inventoryRestored: true`). |
| `PATCH` | `/orders/:id/approve` | Admin | None | `200`. MongoDB transaction: atomically deducts variant stock (`$inc: -qty`), sets `status: "approved"`, `inventoryDeducted: true`, `approvedAt`. |
| `PATCH` | `/orders/:id/reject` | Admin | `{ rejectionReason }` *(min 3 chars)* | `200`. Allowed from `pending` only. |
| `PATCH` | `/orders/:id/process` | Admin | None | `200`. Allowed from `approved` only. |
| `PATCH` | `/orders/:id/ship` | Admin | None | `200`. Allowed from `processing` only. Sets `shippedAt`. |
| `PATCH` | `/orders/:id/deliver` | Admin | None | `200`. Allowed from `shipped` only. Sets `deliveredAt`. |

### 2.8 Store Settings (5) — Mounted at `/settings` *(Added in Phase 14.5.1)*
| Method | Route | Auth | Request Body / FormData | Success Response |
| --- | --- | --- | --- | --- |
| `GET` | `/settings/public` | Public | None | `200 { success: true, data: { settings: { logo: { url, width, height }, defaultLanguage, defaultTheme, updatedAt } } }` |
| `GET` | `/settings` | Admin | None | `200 { success: true, data: { settings: { logo, defaultLanguage, defaultTheme, notifications, updatedAt } } }` |
| `PATCH` | `/settings` | Admin | `{ defaultLanguage?, defaultTheme?, notifications? }` | `200 { success: true, message, data: { settings } }` |
| `POST` | `/settings/logo` | Admin | `multipart/form-data`: `logo` (1 file, ≤ 2 MB, PNG/WebP/JPEG/SVG, 40–1600px) | `200 { success: true, message, data: { settings } }` *(uploads to Cloudinary & cleans up previous asset)* |
| `DELETE` | `/settings/logo` | Admin | None | `200 { success: true, message, data: { settings } }` *(restores default logo & cleans up Cloudinary asset)* |

---

## 3. Source-Verified Request & Response Examples

### Login (`POST /login`)
```json
// Request
{ "email": "customer@example.com", "password": "Password123!" }

// 200 Response (+ Set-Cookie: token=<jwt>; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800)
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "user": {
      "id": "65f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Nour Hassan",
      "email": "customer@example.com",
      "phone": "01012345678",
      "role": "customer",
      "isActive": true,
      "createdAt": "2026-12-01T10:00:00.000Z",
      "updatedAt": "2026-12-01T10:00:00.000Z"
    }
  }
}
```

### Cart (`GET /cart`)
```json
{
  "success": true,
  "data": {
    "cart": {
      "items": [
        {
          "itemId": "65f1...",
          "product": {
            "id": "65f2...",
            "name": "Tailored Linen Trench Coat",
            "slug": "tailored-linen-trench-coat",
            "image": { "_id": "65f3...", "url": "https://res.cloudinary.com/...", "alt": "..." },
            "isActive": true
          },
          "variantId": "65f4...",
          "size": "M",
          "color": "Warm Sand",
          "colorCode": "#D6C5B0",
          "sku": "FW-WMN-001-M",
          "quantity": 1,
          "available": true,
          "inStock": true,
          "availableStock": 7,
          "stockWarning": null,
          "originalUnitPrice": 4200,
          "discountAmount": 350,
          "discountPercentage": 8.33,
          "finalUnitPrice": 3850,
          "itemSubtotal": 3850,
          "discountApplied": true
        }
      ],
      "summary": {
        "originalSubtotal": 4200,
        "totalDiscount": 350,
        "cartSubtotal": 3850,
        "totalItemCount": 1,
        "unavailableItemCount": 0
      }
    }
  }
}
```

### Checkout (`POST /orders`)
```json
// Request
{
  "shippingZoneId": "65f5a2b3c4d5e6f7a8b9c0d5",
  "shippingAddress": {
    "fullName": "Nour Hassan",
    "phone": "01012345678",
    "governorate": "Cairo",
    "city": "Maadi",
    "street": "14 Road 233",
    "building": "Building 8",
    "apartment": "Floor 3, Apt 11",
    "additionalDetails": "Call 15 minutes before arrival"
  }
}
```

---

## 4. Authentication & Cookie Behavior

- **Cookie Name**: `token` (`HttpOnly: true`, `path: '/'`, `maxAge: 7 days`, `secure: NODE_ENV === 'production'`, `sameSite: NODE_ENV === 'production' ? 'strict' : 'lax'`).
- **CORS**: `cors({ origin: process.env.CLIENT_URL, credentials: true })`. Backend `.env` must set `CLIENT_URL=http://localhost:3000` for local Next.js dev.
- **Registration Flow**: `POST /register` returns `201` with `{ data: { user } }` but does **not** issue a cookie; Frontend should redirect to `/login` (or prompt sign-in) after registration.
- **Session Hydration**: On app boot, an `AuthProvider` should call `GET /me` with `credentials: "include"`. A `401` response simply sets `user = null` (guest mode) without forcing redirects on public pages.
- **Route Protection**:
  - Frontend guards for `/account/*` and `/admin/*` improve UX, while Backend `authenticate` + `authorizeRoles('admin')` remain the authoritative security boundary.
  - Never store JWTs in `localStorage` or `sessionStorage`.
  - On `401` during authenticated mutations, clear client auth state and redirect to `/login?next=<pathname>`.

---

## 5. Frontend-to-Backend API Mapping

| Frontend Feature | Backend Endpoint | Method | Auth Required | Request Shape | Response Shape | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Login (`/login`) | `/login` | `POST` | No | `{ email, password }` | `{ success, message, data: { user } }` + cookie | **Ready** |
| Register (`/register`) | `/register` | `POST` | No | `{ name, email, password, phone }` *(all 4 required by `auth.validation.js`)* | `{ success, message, data: { user } }` | **Adaptation Required** (`fullName` → `name`; `phone` required; does not set cookie) |
| Logout | `/logout` | `POST` | No | None | `{ success, message }` | **Ready** |
| Current User Hydration | `/me` | `GET` | Yes (Cookie) | None | `{ success, data: { user } }` | **Ready** |
| Forgot Password (`/forgot-password`) | — | — | — | — | — | **Backend Missing** |
| Reset Password (`/reset-password`) | — | — | — | — | — | **Backend Missing** |
| Change Password (`/account/password`) | — | — | — | — | — | **Backend Missing** |
| Public Categories & Navigation | `/categories` | `GET` | No | `?parentCategory=` | `{ success, count, data: { categories } }` | **Ready** |
| Category Page (`/categories/[slug]`) | `/categories/:id` | `GET` | No | ObjectId param only | `{ success, data: { category } }` | **Adaptation Required** (lookup by slug via `/categories` or add slug endpoint) |
| Shop Listing, Search, Sort, Pagination (`/shop`) | `/products` | `GET` | No | `?page&limit&search&category&minPrice&maxPrice&size&color&sort` | `{ success, count, pagination, data: { products } }` | **Adaptation Required** (`price-asc` → `price_asc`; single category/size/color; no `inStockOnly`/`onSaleOnly` param) |
| Homepage Featured / New Arrivals | `/products` | `GET` | No | `?isFeatured=true&sort=newest&limit=4` | `{ success, count, pagination, data: { products } }` | **Ready** |
| Product Details (`/products/[slug]`) | `/products/:id` | `GET` | No | ObjectId param only | `{ success, data: { product } }` | **Adaptation Required** (Backend requires ObjectId, not slug) |
| Cart Get / Add / Update / Remove / Clear | `/cart`, `/cart/items`, `/cart/items/:itemId` | `GET`, `POST`, `PATCH`, `DELETE` | **Yes (Cookie)** | `{ productId, variantId, quantity }` / `{ quantity }` | `{ success, data: { cart: { items, summary } } }` | **Adaptation Required** (requires auth; uses `variantId` & `itemId` ObjectIds; guest cart must stay local) |
| Cart Promo Codes | — | — | — | — | — | **Backend Missing** |
| Shipping Zones (Checkout) | `/shipping` | `GET` | No | None | `{ success, count, data: { shippingZones } }` | **Ready** |
| Checkout Order Creation (`/checkout`) | `/orders` | `POST` | **Yes (Cookie)** | `{ shippingZoneId, shippingAddress: { fullName, phone, governorate, city, street, building, apartment?, additionalDetails? } }` | `{ success, message, data: { order } }` | **Adaptation Required** (field name mapping + `shippingZoneId` required + auth required) |
| Customer Orders (`/account/orders`) | `/orders/my-orders` | `GET` | Yes | `?page&limit&status` | `{ success, count, pagination, data: { orders } }` | **Ready** |
| Order Details (`/account/orders/[id]`) | `/orders/:id` | `GET` | Yes (Owner/Admin) | ObjectId param | `{ success, data: { order } }` | **Adaptation Required** (ObjectId param + Backend timestamps vs mock timeline) |
| Cancel Own Pending Order | `/orders/:id/cancel` | `PATCH` | Yes (Owner) | `{ cancellationReason? }` | `{ success, message, data: { order } }` | **Ready** |
| Customer Profile Update (`/account/profile`) | — | — | — | — | — | **Backend Missing** |
| Saved Addresses CRUD (`/account/addresses`) | — | — | — | — | — | **Backend Missing** |
| Wishlist Sync (`/account/wishlist`) | — | — | — | — | — | **Backend Missing** (keep `localStorage` until Backend adds Wishlist) |
| Admin Products CRUD & Status | `/products`, `/products/:id`, `/products/:id/status` | `GET`, `POST`, `PATCH`, `DELETE` | Admin | Product payload / `{ isActive }` | `{ success, data: { product(s) } }` | **Adaptation Required** (`isActive` boolean vs `active\|draft\|out_of_stock`; `includeInactive=true`) |
| Admin Product Image Upload/Delete | `/products/:id/images`, `/products/:id/images/:imageId` | `POST`, `DELETE` | Admin | `FormData` (`images`) | `{ success, data: { product } }` | **Adaptation Required** (Frontend currently accepts path strings; add file input) |
| Admin Categories CRUD | `/categories`, `/categories/:id` | `GET`, `POST`, `PATCH`, `DELETE` | Admin | `{ name, description?, image?, parentCategory?, isActive?, sortOrder? }` | `{ success, data: { category(ies) } }` | **Adaptation Required** (`parentId` → `parentCategory`; `status` → `isActive`) |
| Admin Orders List & Transitions | `/orders`, `/orders/:id/{approve,reject,process,ship,deliver,cancel}` | `GET`, `PATCH` | Admin | `{ rejectionReason }` for reject; `{ cancellationReason? }` for cancel | `{ success, data: { order(s) } }` | **Adaptation Required** (action-specific endpoints; cannot cancel from `processing`) |
| Admin Shipping Zones CRUD | `/shipping`, `/shipping/:id` | `GET`, `POST`, `PATCH`, `DELETE` | Admin | `{ governorate, shippingCost, estimatedDelivery, isActive? }` | `{ success, data: { shippingZone(s) } }` | **Adaptation Required** (`costEgp` → `shippingCost`; `status` → `isActive`) |
| Admin Analytics (`/admin`) | — | — | — | — | — | **Backend Missing** |
| Admin Customers (`/admin/customers`) | — | — | — | — | — | **Backend Missing** |
| Admin Promotions (`/admin/promotions`) | — | — | — | — | — | **Backend Missing** |
| Admin Settings (`/admin/settings`) | — | — | — | — | — | **Backend Missing** |

---

## 6. Data Model Compatibility

| Entity | Frontend Model | Backend Model | Key Differences to Adapt |
| --- | --- | --- | --- |
| **User** | `fullName`, `email`, `phone`, `memberSince` | `_id` (serialized `id`), `name`, `email`, `phone`, `role` (`customer\|admin`), `isActive`, `createdAt` | `fullName` ↔ `name`; `role` drives Admin access. |
| **Category** | `id`, `name`, `slug`, `parentId`, `status` (`active\|inactive`), `image`, `productCount` | `_id`, `name`, `slug`, `description`, `image`, `parentCategory` (populated `{ _id, name, slug }` or `null`), `isActive`, `sortOrder` | `parentId` ↔ `parentCategory`; `status` ↔ `isActive`; Backend does not return `productCount`. |
| **Product** | `id`, `slug`, `sku`, `priceEgp`, `compareAtPriceEgp`, `categorySlugs[]`, `sizes[]`, `colors[]`, `stockCount`, `gallery[]` | `_id`, `name`, `slug`, `description`, `category` (single ObjectId, populated `{ _id, name, slug }`), `images: [{ _id, url, publicId, alt }]`, `variants: [{ _id, size, color, colorCode, price, stock, sku, originalPrice, discountAmount, finalPrice, discountPercentage }]`, `discount`, `discountApplied`, `isFeatured`, `isActive` | **Major**: Pricing, SKU, and stock live **per variant** in Backend, not at product root. Images are Cloudinary objects (`url`). Add `res.cloudinary.com` to `next.config.ts` `images.remotePatterns`. |
| **Cart** | `StoredCartItem` (`productId`, `color`, `size`, `quantity`) in `localStorage` | `Cart.items: [{ _id (itemId), product, variantId, quantity }]`, response includes `summary` (`originalSubtotal`, `totalDiscount`, `cartSubtotal`, `totalItemCount`, `unavailableItemCount`) | Backend requires `variantId` ObjectId and auth cookie; updates/deletes use cart `itemId` (`_id`). |
| **Order** | `reference`, `address` (`cityArea`, `streetAddress`, `buildingNumber`, `apartmentFloor`, `notes`), `totalEgp` | `_id`, `orderNumber` (`FW-YYYYMMDD-XXXXXXXX`), `user`, `items[]` (snapshots with `SKU`, `originalUnitPrice`, `finalUnitPrice`, `itemSubtotal`), `shippingAddress` (`city`, `street`, `building`, `apartment`, `additionalDetails`), `shippingZone`, `shippingCost`, `subtotal`, `totalDiscount`, `totalPrice`, `status`, `approvedAt`, `shippedAt`, `deliveredAt`, `cancelledAt`, `rejectedAt`, `inventoryDeducted`, `inventoryRestored` | Address field names differ; Backend has no `paymentStatus` field and no automatic free-shipping threshold; stock deducts on Admin **approve**, not checkout. |
| **Shipping Zone** | `id`, `governorate`, `costEgp`, `estimatedDelivery`, `status` | `_id`, `governorate`, `shippingCost`, `estimatedDelivery`, `isActive` | `costEgp` ↔ `shippingCost`; `status` ↔ `isActive`. |
| **Promotion** | `AdminPromotion` & `PROMO_CODES` | None (only per-product `product.discount`) | Coupon/promo-code model does not exist in Backend. |

---

## 7. Missing Backend Endpoints

### Essential for Full Launch
- **Product/Category Lookup by Slug** (`GET /products/slug/:slug`, `GET /categories/slug/:slug`) — needed unless Frontend routes switch to ObjectIds or fetch list-then-match.
- **Customer Profile Update** (`PATCH /me` or `PATCH /users/profile`) — required for `/account/profile`.
- **Change Password** (`PATCH /change-password`) — required for `/account/password`.
- **Forgot / Reset Password** (`POST /forgot-password`, `POST /reset-password`) — required for `/forgot-password` and `/reset-password`.

### Useful / Feature-Completing (Optional for MVP)
- **Saved Addresses CRUD** (`/users/addresses`) — currently localStorage-backed on `/account/addresses`.
- **Wishlist API** (`/wishlist`) — can remain `localStorage`-backed until Backend adds persistence.
- **Promo / Coupon Codes** (`/promotions`, `/cart/apply-promo`) — Backend currently supports per-product discounts only.
- **Admin Customers & Analytics** (`/admin/customers`, `/admin/analytics`, `/admin/settings`).

### Already Implemented in Backend
- Auth (`register`, `login`, `logout`, `me`), Categories CRUD, Products CRUD + Cloudinary image upload/delete + status toggle, Authenticated Cart CRUD, Shipping Zones CRUD, Full Transactional Orders + Admin Fulfillment Transitions.

---

## 8. Security Considerations & Integration Risks

1. **CORS Origin Match**: `Backend/src/app.js` uses `origin: process.env.CLIENT_URL` with `credentials: true`. Must match the exact Frontend origin (`http://localhost:3000`) or browsers will block cookies.
2. **Rate Limiting Installed but Unmounted**: `express-rate-limit` is in `Backend/package.json` but not wired into `auth.routes.js` or `app.js` — recommend enabling on `/login` and `/register` before production.
3. **Production Cookie `sameSite: 'strict'`**: Works great when Frontend and Backend share the same registrable site; if deployed on different domains in production, `sameSite: 'none'` + `secure: true` will be required.
4. **Validation Error Shape Mismatch**: Frontend `src/types/api.ts` currently types `errors?: Record<string, string | string[]>`, whereas Backend returns `errors: Array<{ field: string; message: string }>`. Update `ApiErrorPayload` in Phase 13.2.
5. **Guest Cart vs Authenticated Cart**: Backend `/cart` rejects guests (`401`). Integration must keep guest cart in `localStorage` and merge guest items into `/cart/items` upon login.
6. **Free Shipping Rule Discrepancy**: Frontend currently displays complimentary shipping over `2,000 EGP`, while Backend `order.service.js` always charges `shippingZone.shippingCost`. Align Frontend checkout display with actual `shippingZone.shippingCost` from `GET /shipping`.
7. **Cloudinary Remote Images**: Add `res.cloudinary.com` to `Frontend/next.config.ts` `images.remotePatterns` before rendering live product photos via `next/image`.
8. **MongoDB Replica Set Requirement**: `order.service.js` uses `mongoose.startSession()` transactions (`createOrderFromCart`, `approveOrder`, `cancelOrder`). Local MongoDB must run as a replica set (or MongoDB Atlas) for transactions to succeed.

---

## 9. Recommended Implementation Order

1. **Phase 13.2 – API Client, Types & Response Adapters**: Update `src/types/api.ts` for Backend's `{ success, message, data, errors: Array<{ field, message }> }` envelope, add `res.cloudinary.com` to `next.config.ts`, and create typed service modules in `src/services/`.
2. **Phase 13.3 – Authentication & Session Hydration**: Build `AuthProvider` (`GET /me`), wire `/login`, `/register`, and Logout with HttpOnly cookies, and add UX route guards for `/account` and `/admin` (`role === 'admin'`).
3. **Phase 13.4 – Public Categories, Products & Variants**: Connect Homepage, `/shop`, `/categories/[slug]`, and `/products/[slug]` to `GET /categories` and `GET /products` with full per-variant pricing/stock/SKU adapters.
4. **Phase 13.5 – Hybrid Guest + Authenticated Cart**: Connect `CartProvider` to `/cart` when authenticated, keep guest `localStorage` cart when signed out, and merge guest items on login.
5. **Phase 13.6 – Live Shipping Zones & Transactional Checkout**: Load `GET /shipping` zones in `/checkout`, map address fields to Backend schema, submit `POST /orders`, and display real `orderNumber` on `/checkout/success`.
6. **Phase 13.7 – Customer Orders & Account Integration**: Connect `/account/orders`, `/account/orders/[id]`, and `PATCH /orders/:id/cancel` to real Backend endpoints; clearly keep missing endpoints (Profile edit, Saved Addresses, Wishlist, Password Change) marked local/pending until Backend adds them.
7. **Phase 13.8 – Admin Dashboard Integration**: Connect `/admin/products` (including Cloudinary file upload), `/admin/categories`, `/admin/orders` (action endpoints + valid transitions), and `/admin/shipping` to real Admin endpoints, while keeping Analytics, Customers, Promotions, and Settings clearly marked as mock until Backend endpoints exist.


---

## 10. Phase 13.2 – API Foundation, DTOs & Response Adapters

> Implemented in Phase 13.2 (infrastructure only; no live API calls are wired into UI features yet).

### 10.1 API Client & Endpoint Constants
- **Base URL & Endpoints**: `src/constants/api.ts` exports `API_BASE_URL` (normalized from `NEXT_PUBLIC_API_URL`, defaulting to `http://localhost:5000`), `normalizeApiBaseUrl()`, `buildApiUrl()`, and `API_ENDPOINTS` covering all 38 source-verified Backend endpoints across `health`, `auth`, `categories`, `products`, `cart`, `shipping`, and `orders`. Missing Backend endpoints are intentionally omitted.
- **HTTP Client**: `src/lib/api-client.ts` exports `apiClient` (`get`, `post`, `put`, `patch`, `delete`), `apiRequest`, `serializeQueryParams`, and `appendQueryParams`:
  - Sends `credentials: "include"` by default for HttpOnly JWT cookies.
  - Serializes plain objects as JSON (`Content-Type: application/json`), passes `FormData` untouched (removing any manual `Content-Type` so the browser sets the multipart boundary), and handles empty `204`/`205` responses safely.
  - Serializes string, number, boolean, and array query parameters while omitting `undefined` and `null`.

```ts
import { API_ENDPOINTS } from "@/constants/api";
import { apiClient } from "@/lib/api-client";
import { adaptBackendProduct } from "@/lib/adapters";
import type { BackendApiResponse, BackendProduct } from "@/types/api";

const res = await apiClient.get<BackendApiResponse<{ products: BackendProduct[] }>>(
  API_ENDPOINTS.products.list,
  { params: { page: 1, limit: 12, sort: "newest", isFeatured: true } },
);
const products = (res.data?.products ?? []).map(adaptBackendProduct);
```

### 10.2 Structured Error Handling
- `src/types/api.ts` defines `ApiError` (aliased as `ApiClientError` for backward compatibility) with `status`, `kind`, `validationErrors`, `payload`, `rawBody`, `isNetworkError`, and `cause`.
- Helper predicates: `isApiError`, `isValidationError`, `isUnauthorizedError`, `isForbiddenError`, `isNotFoundError`, `isServerError`, `isNetworkError`, `hasHttpStatus`.
- Backend Zod errors (`errors: Array<{ field: string; message: string }>`) are converted into flat form error maps via `error.toFieldErrors(fieldAliases)` or `mapValidationErrorsToForm()`:

```ts
import { isValidationError } from "@/types/api";

try {
  await apiClient.post(API_ENDPOINTS.auth.register, payload);
} catch (error) {
  if (isValidationError(error)) {
    const fieldErrors = error.toFieldErrors({ name: "fullName" });
    // -> { fullName: "Name must be at least 3 characters" }
  }
}
```

### 10.3 Backend DTOs & Response Adapters
- **DTOs**: `src/types/backend-dto.ts` (re-exported from `src/types/api.ts`) defines source-verified DTOs: `BackendUser`, `BackendCategory`, `BackendProduct`, `BackendProductVariant`, `BackendProductImage`, `BackendProductDiscount`, `BackendCart`, `BackendCartItem`, `BackendCartSummary`, `BackendOrder`, `BackendOrderItem`, `BackendShippingAddress`, `BackendShippingZone`, and `BackendApiResponse<T>`.
- **Adapters (`src/lib/adapters/`)**:
  - `user.adapter.ts`: `adaptBackendUser`, `toBackendRegisterPayload` (`fullName` → `name`).
  - `category.adapter.ts`: `adaptBackendCategory`, `adaptBackendCategories`, `toBackendCategoryPayload` (`parentId` → `parentCategory`, `status` → `isActive`).
  - `product.adapter.ts`: `adaptBackendProduct`, `adaptBackendProductVariant`, `adaptBackendProductToAdmin`, `isCloudinaryUrl`, `normalizeProductImage`.
    - **Deliberate Display-Price Strategy**: Because Backend stores price and stock strictly per variant (`variants[]`), `adaptBackendProduct` selects the lowest `finalPrice` among **in-stock** variants (falling back to all variants if all are out of stock) for card-level `priceEgp` and sets `compareAtPriceEgp` only when an active discount reduces that variant's price. All variant-level prices, discounts, SKUs, stocks, and MongoDB IDs are preserved in `variants[]`, alongside `minPriceEgp`, `maxPriceEgp`, and `hasVariablePricing`.
  - `cart.adapter.ts`: `adaptBackendCart`, `adaptBackendCartItem`, `adaptBackendCartSummary` (preserves server `itemId`, `variantId`, `stockWarning`, and server-computed pricing).
  - `order.adapter.ts`: `adaptBackendOrder`, `adaptBackendOrderToAdmin`, `adaptBackendShippingAddress`, `toBackendShippingAddress` (`cityArea` ↔ `city`, `streetAddress` ↔ `street`, `buildingNumber` ↔ `building`, `apartmentFloor` ↔ `apartment`, `notes` ↔ `additionalDetails`).
  - `shipping.adapter.ts`: `adaptBackendShippingZone`, `adaptBackendShippingZones`, `toBackendShippingZonePayload` (`costEgp` ↔ `shippingCost`, `status` ↔ `isActive`).

### 10.4 Cloudinary Configuration & Verification
- `next.config.ts` restricts remote Next.js Image optimization strictly to `https://res.cloudinary.com/**` via `images.remotePatterns`. Local images under `public/images/` continue working unchanged.
- **Automated Unit Verification (zero external test dependencies)**:
  ```powershell
  node --import ./src/lib/__tests__/resolve-ts.mjs --test src/lib/__tests__/api-foundation.test.ts
  ```
- **Known Assumptions**:
  - `AdminOrder.paymentStatus` is derived from Backend order `status` (`delivered` → `paid`, `cancelled`/`rejected` → `refunded`, others → `pending`) because Backend does not yet persist a separate payment status field.
  - `AdminCategory.productCount` defaults to `0` unless supplied via `productCountsById` because Backend `GET /categories` does not aggregate product counts.


---

## 11. Phase 13.4 – Public Catalog Integration

> Source-verified against `Backend/src/modules/categories/category.service.js` and `Backend/src/modules/products/product.service.js` + `product.validation.js`.

### 11.1 Verified Query & Filter Support
- **`GET /categories`**: Returns active categories sorted by `{ sortOrder: 1, name: 1 }` with `parentCategory` populated (`name`, `slug`). Supports `?parentCategory=null|<ObjectId>`.
- **`GET /products`**: Returns active products with `category` populated (`name`, `slug`) and server-priced `variants[]`.
  - **Server-side params**: `page` (default `1`), `limit` (default `12`, max `100`), `search` (case-insensitive regex on `name`), `category` (single ObjectId), `isFeatured` (`"true"|"false"`), `minPrice`, `maxPrice` (checked against `variant.finalPrice`), `size` (single exact case-insensitive match), `color` (single exact case-insensitive match), `sort` (`newest | oldest | price_asc | price_desc`).
  - **Client-side refinement**: Only when unsupported Backend filters are active (`inStockOnly`, `onSaleOnly`, or >1 category/size/color), `CatalogExplorer` fetches up to `limit=100` active products and applies safe client-side refinement.

### 11.2 Slug-to-ObjectId Resolution
- Public routes remain `/categories/[slug]` and `/products/[slug]` (no ObjectIds exposed in URLs).
- `resolveCategoryBySlug()` resolves against the 60s-cached `GET /categories` list.
- `resolveProductBySlug()` checks an in-memory `slug → ObjectId` cache populated by prior list fetches and calls `GET /products/:id`; on cache miss, scans active pages (`GET /products?limit=100`), caches discovered pairs, and loads `GET /products/:id`. Missing or inactive (`404`) items render branded Not Found UI.

### 11.3 Authoritative Variant Selection & Pricing
- `src/lib/product-variants.ts` resolves exact `{ color, size } → variantId` on `ProductInfoPanel`.
- Selecting a variant updates displayed price, compare-at price, discount percentage, SKU, and max stock strictly from that Backend variant (`finalPriceEgp`, `originalPriceEgp`, `stock`, `sku`).
- Unavailable color/size combinations are disabled and blocked from submission.

### 11.4 Homepage Merchandising & Mock Transition
- **Shop by Category**: Live top-level categories from `GET /categories` (up to 6), reusing local editorial imagery only when Backend `category.image` is empty.
- **New Arrivals**: `GET /products?sort=newest&limit=4`.
- **Best Sellers (Temporary Strategy)**: Backend does not track sales-ranked best-seller counts, so this section loads `GET /products?isFeatured=true&sort=newest&limit=8` (falling back to newest active products if 0 items are flagged `isFeatured`).
- **No Silent Mock Fallback**: If live catalog APIs fail, public pages show a clear error state with a Retry button rather than silently displaying mock products. Mock catalog data remains available exclusively for Admin demo screens and not-yet-integrated Cart/Wishlist features.


---

## 12. Phase 13.5 – Cart Integration & Guest Migration

> Source-verified against `Backend/src/modules/cart/cart.controller.js`, `cart.service.js`, and `cart.validation.js`.

### 12.1 Verified Cart Endpoints & Semantics
- `GET /cart`: Returns `{ items, summary }` with server-calculated variant discounts, `stockWarning`, and `unavailableReason` for deleted/inactive products or removed variants.
- `POST /cart/items`: Exact payload `{ productId, variantId, quantity }` (MongoDB ObjectIds + int ≥ 1). Combines quantity for duplicate `productId + variantId` and validates against `variant.stock` (`400 Insufficient stock. Available stock: N`).
- `PATCH /cart/items/:itemId`: Payload `{ quantity }` (int ≥ 1), keyed by server-generated cart `itemId`.
- `DELETE /cart/items/:itemId` & `DELETE /cart`: Remove single item or clear all items.

### 12.2 Hybrid Guest & Authenticated Architecture
- **Guest Mode**: Stored in `localStorage` (`fitwear_cart_v1`) with no tokens or user data. Supports live Backend products via `{ productId, variantId, quantity, color, size, snapshot }`.
- **Authenticated Mode**: `CartProvider` uses Backend `/cart` as the sole authoritative source of truth (never falls back to mock data).
- **Guest-to-Authenticated Migration**: On login, `migrateGuestCartToBackend()` fetches `GET /cart`, merges guest items by `productId + variantId`, caps quantities to available stock (including retrying once if Backend reports `Available stock: N`), clears guest `localStorage` only after successful migration, and preserves guest `localStorage` + displays a Retry Sync banner on network/5xx failure.
- **Account Switching / Logout**: In-memory Backend cart state is scoped to `activeUserId` and immediately discarded on logout or account switch so User A's cart is never exposed to User B or a guest.
- **Pricing & Shipping Alignment**: Removed unverified `2,000 EGP` free-shipping bar and local promo code form from Cart Drawer & Order Summary; displays authoritative Backend product discounts and defers shipping calculation to Checkout (Phase 13.6).


---

## 13. Phase 13.6 – Shipping & Checkout Integration

> Source-verified against `Backend/src/modules/shipping/` and `Backend/src/modules/orders/`.

### 13.1 Verified Shipping & Checkout Contract
- **`GET /shipping`**: Public, returns active shipping zones sorted by `governorate: 1` (`_id`, `governorate`, `shippingCost`, `estimatedDelivery`, `isActive`).
- **`POST /orders`**: Requires `authenticate` cookie. Accepts strictly `{ shippingZoneId, shippingAddress: { fullName, phone, governorate, city, street, building, apartment?, additionalDetails? } }` (no payment method, no promo code, no client totals).
- **Transactional Behavior**: Inside a MongoDB session transaction, Backend validates active shipping zone, non-empty cart, active products/variants, and variant stock; snapshots prices & `shippingCost = shippingZone.shippingCost` (no free-shipping threshold); creates a `pending` order (`inventoryDeducted: false`); and clears `cart.items` on commit. Stock is deducted only when an Admin approves the order.
- **`GET /orders/:id`**: Owner or Admin; used by `/checkout/success?orderId=<id>` to reload verified order confirmation on page refresh without creating duplicate orders.

### 13.2 Frontend Checkout Architecture
- `/checkout` is wrapped in `<AuthGuard>` (unauthenticated guests redirect to `/login?next=%2Fcheckout`).
- `ShippingAddressStep` populates governorates exclusively from `GET /shipping` (`getPublicShippingZones()`) and displays Backend's actual `shippingCost` and `estimatedDelivery`.
- `CheckoutFlow` prevents duplicate submissions (`submittingRef`), maps Backend Zod errors back to Step 1 form fields (`CHECKOUT_FIELD_ALIASES`), preserves the cart on failure, and calls `refreshCart()` **only** after `POST /orders` returns `201 Created`.
- `/checkout/success?orderId=<id>` renders only verified Backend order data (`orderNumber`, `status`, items, address, `shippingCost`, `totalPrice`).


---

## 14. Phase 13.7 – Customer Orders Integration

> Source-verified against `Backend/src/modules/orders/order.service.js` (`getMyOrders`, `getOrderById`, `cancelOrder`) and `order.validation.js`.

### 14.1 Verified Customer Orders Contract
- **`GET /orders/my-orders`**: Authenticated. Supports `?page=&limit=&status=` (default `page=1`, `limit=10`, sorted by `createdAt: -1`). Returns `{ success, count, pagination: { total, page, limit, totalPages }, data: { orders } }`.
- **`GET /orders/:id`**: Authenticated (Owner or Admin). Returns `400 Invalid Order ID` for non-ObjectIds, `404 Order not found`, or `403 You do not have permission to view this order` for non-owners.
- **`PATCH /orders/:id/cancel`**:
  - **Customer (`role !== 'admin'`)**: Allowed **only** when `status === 'pending'` (`403` otherwise; no inventory was deducted yet).
  - **Admin (`role === 'admin'`)**: Allowed when `status === 'pending'` or `'approved'` (cancelling an `approved` order atomically restores variant stock in a MongoDB transaction).
  - Optional body `{ cancellationReason }` (`min 3, max 500` chars when provided; omitted/`{}` otherwise).

### 14.2 Frontend Integration
- `/account/orders`, `/account/orders/[id]`, and `/account` Recent Orders are scoped strictly by `user.id` inside `<AuthGuard>` and clear automatically on logout or account switch.
- Order details render only verified Backend fields and lifecycle timestamps (`createdAt`, `approvedAt`, `shippedAt`, `deliveredAt`, `cancelledAt`, `rejectedAt`) with no fabricated courier tracking.
- Cancellation button is shown only when `canCustomerCancelOrder(order.status, user.role)` is `true`, guarded by a confirmation `<Modal>` and `cancellingRef` duplicate-submission lock.


---

## 15. Phase 13.8 – Admin Dashboard Integration

> Source-verified against `product.routes.js`, `category.routes.js`, `order.routes.js`, `shipping.routes.js`, and `upload.middleware.js`.

### 15.1 Connected Live Admin Modules
- **Products (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)**: Connected to `GET /products?includeInactive=true`, `GET /products/:id?includeInactive=true`, `POST /products`, `PATCH /products/:id`, `PATCH /products/:id/status`, `POST /products/:id/images` (multipart field `images`, max 5 files, ≤ 5 MB each, JPEG/PNG/WebP), `DELETE /products/:id/images/:imageId`, and `DELETE /products/:id` (`409` if referenced by orders).
- **Categories (`/admin/categories`)**: Connected to `GET /categories?includeInactive=true`, `POST /categories`, `PATCH /categories/:id`, and `DELETE /categories/:id` (`409` if has children or assigned products).
- **Orders (`/admin/orders`, `/admin/orders/[id]`)**: Connected to `GET /orders`, `GET /orders/:id`, and dedicated lifecycle transition endpoints `PATCH /orders/:id/{approve,reject,process,ship,deliver,cancel}` respecting `ALLOWED_TRANSITIONS` (`pending → approve|reject|cancel`, `approved → process|cancel`, `processing → ship`, `shipped → deliver`) and Backend transactional inventory deduction/restoration.
- **Shipping (`/admin/shipping`)**: Connected to `GET /shipping?includeInactive=true`, `POST /shipping`, `PATCH /shipping/:id`, and `DELETE /shipping/:id` (`409` if referenced by orders).

### 15.2 Unsupported Admin Sections (No Backend Endpoints)
Verified that no Backend routes exist for:
- **Dashboard Overview Analytics (`/admin`)**
- **Customers Management (`/admin/customers`)**
- **Discounts & Promotions (`/admin/promotions`)**
- **Store Settings (`/admin/settings`)**

These 4 views remain clearly marked as frontend demo / local-only previews and are never presented as live Backend data.

---

## Phase 14.6 – Wishlist API Contract

All Wishlist endpoints require authentication via the existing JWT HttpOnly cookie (`credentials: "include"`). Each user has one Wishlist document (`user` unique index) scoped strictly to `req.user._id`. Product prices and stock are never stored on the Wishlist document; they are dynamically populated and enriched with server-calculated pricing on every response.

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/wishlist` | Authenticated | Fetch authenticated user's Wishlist with live product details & summary |
| `POST` | `/wishlist/items` | Authenticated | Add a product to Wishlist (idempotent; prevents duplicates) |
| `DELETE` | `/wishlist/items/:productId` | Authenticated | Remove a product from Wishlist (works even for deleted/inactive products) |
| `DELETE` | `/wishlist` | Authenticated | Clear all items from the authenticated user's Wishlist |

### Request / Response Examples

#### `POST /wishlist/items`
Request Body:
```json
{ "productId": "65f1a2b3c4d5e6f7a8b9c0d1" }
```
Response (`200 OK`):
```json
{
  "success": true,
  "message": "Product added to wishlist successfully",
  "data": {
    "alreadyExists": false,
    "wishlist": {
      "items": [
        {
          "productId": "65f1a2b3c4d5e6f7a8b9c0d1",
          "addedAt": "2026-12-14T18:30:00.000Z",
          "available": true,
          "unavailableReason": null,
          "product": { "_id": "65f1a2b3c4d5e6f7a8b9c0d1", "name": "...", "variants": [] }
        }
      ],
      "summary": {
        "totalItemCount": 1,
        "availableItemCount": 1,
        "unavailableItemCount": 0
      }
    }
  }
}
```

### Error Cases
- `400 Bad Request`: Invalid MongoDB ObjectId (`errors: [{ field: "productId", message: "Invalid MongoDB ObjectId" }]`) or attempting to add an inactive product (`"Product is currently unavailable"`).
- `401 Unauthorized`: Missing, expired, or invalid JWT HttpOnly cookie.
- `404 Not Found`: Attempting to add a non-existent product (`"Product not found"`).
- Deleted or deactivated products already in a user's Wishlist are returned on `GET /wishlist` with `available: false` and `unavailableReason` (`"Product no longer exists"` or `"Product is currently inactive"`) so the UI can display and remove them safely.

---

## Phase 14.7 – Notifications REST API & Socket.IO Real-Time Contract

All Notification endpoints and Socket.IO connections reuse the existing JWT HttpOnly cookie (`token`) with `credentials: "include"`. MongoDB (`Notification` collection) is the permanent source of truth; Socket.IO provides real-time delivery and unread count updates when clients are connected.

### REST Endpoints

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/notifications?page=1&limit=20&isRead=false` | Authenticated | Paginated notifications for current user (newest first) + `unreadCount` |
| `GET` | `/notifications/unread-count` | Authenticated | Current user's unread notification count |
| `PATCH` | `/notifications/:id/read` | Authenticated | Mark one owned notification as read (emits `notification:read` + `notification:unread-count`) |
| `PATCH` | `/notifications/read-all` | Authenticated | Mark all unread notifications for current user as read (emits `notification:read-all` + `notification:unread-count`) |
| `DELETE` | `/notifications/:id` | Authenticated | Delete one owned notification (emits `notification:deleted` + `notification:unread-count`) |
| `DELETE` | `/notifications` | Authenticated | Clear all notifications for current user (emits `notification:deleted` + `notification:unread-count`) |

### Notification Types & Translation Keys

| Type | Audience | `titleKey` / `messageKey` | `variables` |
| :--- | :--- | :--- | :--- |
| `order_placed` | `customer` | `notifications.orderPlaced.{title,message}` | `{ orderNumber, totalPrice }` |
| `order_approved` | `customer` | `notifications.orderApproved.{title,message}` | `{ orderNumber }` |
| `order_rejected` | `customer` | `notifications.orderRejected.{title,message}` | `{ orderNumber }` |
| `order_processing` | `customer` | `notifications.orderProcessing.{title,message}` | `{ orderNumber }` |
| `order_shipped` | `customer` | `notifications.orderShipped.{title,message}` | `{ orderNumber }` |
| `order_delivered` | `customer` | `notifications.orderDelivered.{title,message}` | `{ orderNumber }` |
| `order_cancelled` | `customer` | `notifications.orderCancelled.{title,message}` | `{ orderNumber }` |
| `admin_new_order` | `admin` | `notifications.adminNewOrder.{title,message}` | `{ orderNumber, totalPrice }` |
| `admin_order_cancelled` | `admin` | `notifications.adminOrderCancelled.{title,message}` | `{ orderNumber }` |
| `admin_new_customer` | `admin` | `notifications.adminNewCustomer.{title,message}` | `{ customerName }` |
| `admin_low_stock` | `admin` | `notifications.adminLowStock.{title,message}` | `{ productName, sku, stock }` |
| `admin_out_of_stock` | `admin` | `notifications.adminOutOfStock.{title,message}` | `{ productName, sku, stock }` |

### Socket.IO Configuration & Events

- **Server**: Attached to the existing Express HTTP server (`NEXT_PUBLIC_API_URL`, e.g. `http://localhost:5000`), CORS origin `CLIENT_URL` with `credentials: true`.
- **Client connection**: `io(API_BASE_URL, { withCredentials: true, transports: ["websocket", "polling"] })`.
- **Server-controlled rooms**: `user:{userId}` (all authenticated users) and `admins` (active admin accounts only). Clients cannot join arbitrary rooms.
- **Server → Client events**:
  - `notification:new`: `{ notification }`
  - `notification:read`: `{ notificationId, readAt }`
  - `notification:read-all`: `{ readAt }`
  - `notification:deleted`: `{ notificationId }` or `{ clearedAll: true }`
  - `notification:unread-count`: `{ unreadCount }`
- **Scaling Note**: Single-instance deployment uses Socket.IO's default in-memory adapter. Multi-instance horizontal scaling requires adding `@socket.io/redis-adapter`.

---

## Phase 14.7.1 – Notification Reliability, Partial Unique Index & Environment Audit

### 1. Dedupe Index (Partial Unique Index)
- Replaced the compound sparse index `{ recipient: 1, dedupeKey: 1 }` (`sparse: true`) with a **partial unique index** (`recipient_dedupeKey_partial_unique`):
  ```json
  {
    "key": { "recipient": 1, "dedupeKey": 1 },
    "unique": true,
    "partialFilterExpression": { "dedupeKey": { "$exists": true, "$type": "string", "$gt": "" } }
  }
  ```
- Multiple notifications without `dedupeKey` are now allowed per recipient, while duplicate `(recipient, dedupeKey)` entries remain strictly prevented.
- `Notification.ensureNotificationIndexes()` runs on server startup to safely drop any legacy sparse `{ recipient: 1, dedupeKey: 1 }` index without touching existing notification documents.

### 2. Durable Notification Delivery (Transactional Outbox)
- Added `NotificationOutbox` collection (`Backend/src/modules/notifications/notificationOutbox.model.js`) and worker (`Backend/src/modules/notifications/notificationOutbox.service.js`).
- **Atomic Transactional Enqueue (Phase 14.7.1 + 14.7.2)**: Every business state change that generates a notification now commits atomically alongside its `NotificationOutbox` record inside the same MongoDB transaction session (`runInTransaction`):
  - Orders: `createOrderFromCart`, `approveOrder`, `rejectOrder`, `processOrder`, `shipOrder`, `deliverOrder`, and `cancelOrder` (both `pending` and `approved` paths).
  - Products: `updateProduct` opens a MongoDB transaction **only** when one or more variants cross into Low Stock (`1..5`) or Out of Stock (`0`); non-alertable product edits (copy, pricing, restocking) avoid unnecessary transactions.
  - Auth: `registerUser` atomically creates the customer account and enqueues `customer_registered`.
  - If either the business write or outbox insertion fails, the entire transaction aborts with zero persisted outbox events and zero Socket.IO emissions.
- **Non-Blocking Delivery & Retry**: `triggerOutboxDrain()` schedules immediate asynchronous delivery via `setImmediate` so HTTP checkout/order transitions never wait on Socket.IO. Failed attempts are retried with exponential backoff up to `maxAttempts` (default `5`), recording `lastError` and transitioning exhausted events to `status: "failed"` for observability.
- **Restart Recovery**: On server boot (`startOutboxWorker()`), pending events and stale `processing` locks (older than 2 minutes) are automatically reclaimed and processed.
- **Persistence-Before-Emit & Idempotency**: `Notification.create(...)` is always awaited before `emitToUser(...)`. Because every event uses deterministic per-recipient `dedupeKey` values, retries after partial failures never duplicate already-persisted notifications.

### 3. Verified Backend Environment Variables
- Audited `Backend/src/config/database.js`: the Backend strictly requires **`MONGO_URI`** (NOT `MONGODB_URI`). Do not rename `MONGO_URI`.
- Other required Backend env variables: `JWT_SECRET`, `CLIENT_URL` (optional default `http://localhost:3000`), `PORT` (optional default `5000`), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

---

## Phase 14.8 – Customer Notifications Frontend & Socket.IO Client Integration

- **Socket.IO Client (`src/lib/socket-client.ts`, `src/providers/socket-provider.tsx`)**:
  - Uses `socket.io-client@^4.8.4` with `withCredentials: true` (HttpOnly JWT cookie only; never reads or stores tokens).
  - Connects strictly when an authenticated `user.id` is active; disconnects cleanly on logout and reinitializes on account switch.
  - Prevents duplicate sockets and duplicate event listeners; triggers `onReconnect` recovery callback when reconnecting after network interruptions.
- **Notification State (`src/providers/notification-provider.tsx`, `src/services/notification.service.ts`)**:
  - Hydrates from `GET /notifications` on login and after Socket.IO reconnects.
  - Reconciles all 5 live events (`notification:new`, `notification:read`, `notification:read-all`, `notification:deleted`, `notification:unread-count`) without duplicates.
  - Scopes state strictly to `user.id` so logging out or switching users never exposes prior notifications.
  - Supports optimistic updates with automatic rollback on API failure.
- **Customer UI**:
  - Storefront header Bell + animated Dropdown (`src/features/notifications/components/notification-bell.tsx`) with `99+` unread badge, safe internal link validation, explicit read/delete controls, and localized EN/AR copy resolved dynamically from Backend `titleKey`/`messageKey`/`variables`.
  - Dedicated `/account/notifications` inbox page (`src/app/account/notifications/page.tsx`) integrated into `AccountShell` with All/Unread/Read filters, Load More pagination, Mark All Read, and Clear All confirmation modal.

---

## Phase 14.9 – Admin Notifications Frontend & Socket.IO Reuse

- **Zero Duplicate Connections & Per-Admin Isolation**:
  - Admin Notifications reuse the exact same authenticated `SocketProvider` and user-scoped `NotificationProvider` (`useNotifications()`) — no second Socket.IO connection is created for `/admin` pages.
  - Each active Admin sees, reads, deletes, and clears only their own persisted MongoDB notifications (`recipient: admin._id`).
- **Admin UI**:
  - Replaced legacy demo alerts in `AdminHeader` (`src/features/admin/components/admin-header.tsx`) with real-time `AdminNotificationBell` (`src/features/admin/notifications/admin-notification-bell.tsx`) featuring unread badge (`99+` cap), live updates, explicit mark-as-read/delete actions, and safe internal Admin routing (`resolveAdminNotificationLink`).
  - Added `/admin/notifications` (`src/app/admin/notifications/page.tsx` + `src/features/admin/notifications/admin-notifications-view.tsx`) protected by `AdminShell` (`AuthGuard requiredRole="admin"`) with All/Unread/Read filters, Orders/Inventory/Customers type filters, Load More pagination, Mark All Read, Clear All confirmation modal, and live unread badge in `AdminSidebar`.
  - Verified Admin destinations: `/admin/orders/{orderId}`, `/admin/products/{productId}/edit`, and `/admin/customers` (no invented routes).
