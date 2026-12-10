# Canteen Pre-Order Management System

A full-stack **Canteen Pre-Order Management System** built with **MongoDB, Express.js, React.js, and Node.js**, featuring JWT authentication, bcrypt password hashing, role-based access control (`student` and `admin`), all five required Express middleware layers, a complete Postman collection & environment suite, and a responsive React frontend.

---

## Features

### Student Features
- Register & login with JWT authentication (`bcrypt` password hashing).
- Browse canteen food menu by category and search query.
- View individual food details and live availability.
- Add items to cart and place pre-orders (prices & totals computed securely on the backend from MongoDB).
- View personal order history and cancel eligible (`Pending` / `Accepted`) orders.

### Admin Features
- Secure role-protected Admin Dashboard (`403 Forbidden` for non-admin accounts).
- Add, edit (name, price, availability), and delete food items.
- View all student orders and update order lifecycle status (`Pending` → `Accepted` → `Preparing` → `Ready` → `Completed` / `Cancelled`).

---

## Technology Stack

- **Frontend:** React.js (v18), Vite, Axios, Lucide Icons
- **Backend:** Node.js, Express.js
- **Database:** MongoDB & Mongoose (Local MongoDB & MongoDB Atlas ready)
- **Security & Auth:** JSON Web Tokens (`jsonwebtoken`), `bcrypt`, CORS, `dotenv`
- **API Testing:** Postman Collections & Environments

---

## Deployment Links

- **GitHub Repository:** https://github.com/krrishshrivastava273-cloud/canteen-preorder-management-system
- **Backend API (Render):** *Pending Render setup — deploy `backend/` with `render.yaml`*
- **Frontend App (Vercel):** *Pending Vercel setup — deploy `frontend/` with `VITE_API_BASE_URL`*

### Cloud Deployment Configuration
- **Backend (Render):** Root Directory `backend`, Build `npm install`, Start `npm start`, Health Check `/api/health`, Environment Variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_SECRET`, `CLIENT_URL`.
- **Frontend (Vercel):** Root Directory `frontend`, Framework `Vite`, Build `npm run build`, Output `dist`, SPA rewrites via `frontend/vercel.json`, Environment Variable: `VITE_API_BASE_URL`.

---

## Project Structure

```text
.
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB Mongoose connection
│   ├── controllers/
│   │   ├── authController.js       # Register, Login, Profile
│   │   ├── foodController.js       # Food CRUD operations
│   │   └── orderController.js      # Order placement, retrieval, status update, cancellation
│   ├── middleware/
│   │   ├── loggerMiddleware.js     # 1. Logging Middleware
│   │   ├── validationMiddleware.js # 2. Validation Middleware
│   │   ├── authMiddleware.js       # 3. Authentication Middleware (JWT)
│   │   ├── roleMiddleware.js       # 4. Authorization Middleware (RBAC)
│   │   └── errorMiddleware.js      # 5. Centralized Error Handling Middleware
│   ├── models/
│   │   ├── User.js                 # User schema with bcrypt password hashing
│   │   ├── Food.js                 # Food menu item schema
│   │   └── Order.js                # Pre-order schema with status enum
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── foodRoutes.js
│   │   └── orderRoutes.js
│   ├── utils/
│   │   └── seedData.js             # Initial menu & demo user seeding
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Express server entry point
├── frontend/
│   ├── src/
│   │   ├── api/axiosClient.js      # Axios client with JWT interceptor
│   │   ├── components/             # AuthModal, CartDrawer, OrderHistory, AdminDashboard
│   │   ├── context/AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── postman/
│   ├── Canteen_API_Collection.json
│   ├── Canteen_Local_Environment.json
│   ├── Top_5_Canteen_APIs.postman_collection.json
│   ├── Canteen_Practical_Environment.postman_environment.json
│   ├── API_AUTHENTICITY_AUDIT.md
│   ├── API_TEST_REPORT.md
│   └── EXAM_DEMONSTRATION_GUIDE.md
├── render.yaml
└── README.md
```

---

## Installation & Execution

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`
- **Postman** (for API testing and practical demonstration)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` if needed:
```env
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/canteen_preorder_db
JWT_SECRET=replace_with_a_strong_random_jwt_secret
JWT_EXPIRES_IN=7d
ADMIN_SECRET=replace_with_a_strong_admin_secret
CLIENT_URL=http://localhost:5173
```

Start the backend server (automatically connects to MongoDB and seeds initial menu items + demo accounts if empty):
```bash
npm run dev
# or
npm start
```

Verify health endpoint:
```bash
curl http://localhost:5001/api/health
```

> **Note on Port 5001:** On macOS, **AirPlay Receiver (`AirTunes`)** listens on port `5000` by default (`EADDRINUSE` / `403 Forbidden`), so this project is pre-configured to run on port `5001`.

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

> **Development-Only Demo Accounts (`NODE_ENV !== 'production'`):**
> In local development only, `backend/utils/seedData.js` seeds convenience test accounts when absent (these are **never** seeded when `NODE_ENV=production`):
> - **Student (dev only):** `student@canteen.com` / `password123`
> - **Admin (dev only):** `admin@canteen.com` / `password123`

---

## Five Middleware Layers Implemented

1. **Logging Middleware** (`backend/middleware/loggerMiddleware.js`): Logs HTTP method, URL, ISO timestamp, HTTP status code, and response duration for every request.
2. **Validation Middleware** (`backend/middleware/validationMiddleware.js`): Validates registration, login, food creation/update payloads, order items/quantities, order statuses, and MongoDB ObjectIds before hitting controllers.
3. **Authentication Middleware** (`backend/middleware/authMiddleware.js`): Extracts and verifies `Authorization: Bearer <token>` JWT tokens, attaches `req.user`, and returns `401` on missing/invalid/expired tokens.
4. **Authorization Middleware** (`backend/middleware/roleMiddleware.js`): Checks `req.user.role` against allowed roles (`student`, `admin`) and returns `403 Forbidden` for unauthorized actions.
5. **Error Handling Middleware** (`backend/middleware/errorMiddleware.js`): Registered after all routes (`notFound` + `errorHandler`) to return structured JSON for `404` routes, invalid MongoDB `CastError` IDs (`400`), Mongoose validation errors (`400`), duplicate keys (`409`), and unexpected errors (`500`).

---

## Complete REST API Documentation

Base URL: `http://localhost:5001`

### A. Health Endpoint

#### `GET /api/health`
- **Access:** Public
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Canteen Pre-Order Management System API is running",
  "timestamp": "2026-12-09T10:00:00.000Z"
}
```

### B. Authentication APIs

#### 1. `POST /api/auth/register`
- **Access:** Public (`role: "admin"` requires valid `adminSecret`)
- **Request Body:**
```json
{
  "name": "Rohan Verma",
  "email": "rohan@canteen.com",
  "password": "password123",
  "role": "student"
}
```
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Student registered successfully",
  "token": "<jwt_token>",
  "user": {
    "_id": "6756...",
    "name": "Rohan Verma",
    "email": "rohan@canteen.com",
    "role": "student",
    "createdAt": "2026-12-09T10:00:00.000Z"
  }
}
```

#### 2. `POST /api/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "rohan@canteen.com",
  "password": "password123"
}
```
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "<jwt_token>",
  "user": {
    "_id": "6756...",
    "name": "Rohan Verma",
    "email": "rohan@canteen.com",
    "role": "student",
    "createdAt": "2026-12-09T10:00:00.000Z"
  }
}
```

#### 3. `GET /api/auth/profile`
- **Access:** Protected (`Bearer <token>`)
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "user": {
    "_id": "6756...",
    "name": "Rohan Verma",
    "email": "rohan@canteen.com",
    "role": "student",
    "createdAt": "2026-12-09T10:00:00.000Z"
  }
}
```

### C. Food Management APIs

#### 1. `GET /api/foods`
- **Access:** Public (supports `?category=Snacks`, `?availability=true`, `?search=dosa`)
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Food items retrieved successfully",
  "count": 7,
  "foods": [
    {
      "_id": "6756...",
      "name": "Masala Dosa",
      "description": "Crispy South Indian rice crepe...",
      "price": 60,
      "category": "Breakfast",
      "image": "https://...",
      "availability": true
    }
  ]
}
```

#### 2. `GET /api/foods/:id`
- **Access:** Public
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Food item retrieved successfully",
  "food": {
    "_id": "6756...",
    "name": "Masala Dosa",
    "description": "Crispy South Indian rice crepe...",
    "price": 60,
    "category": "Breakfast",
    "availability": true
  }
}
```

#### 3. `POST /api/foods`
- **Access:** Admin Only (`Bearer <adminToken>`)
- **Request Body:**
```json
{
  "name": "Crispy Veg Burger",
  "description": "Golden crispy vegetable patty with fresh lettuce and sauce.",
  "price": 75,
  "category": "Fast Food",
  "availability": true
}
```
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Food item created successfully",
  "food": {
    "_id": "6756...",
    "name": "Crispy Veg Burger",
    "price": 75,
    "category": "Fast Food",
    "availability": true
  }
}
```

#### 4. `PUT /api/foods/:id`
- **Access:** Admin Only (`Bearer <adminToken>`)
- **Request Body:**
```json
{
  "name": "Crispy Veg Cheese Burger",
  "price": 90,
  "availability": true
}
```
- **Response (`200 OK`):** Returns updated `food`.

#### 5. `DELETE /api/foods/:id`
- **Access:** Admin Only (`Bearer <adminToken>`)
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Food item deleted successfully",
  "food": { "_id": "6756..." }
}
```

### D. Order Management APIs

Allowed statuses: `Pending`, `Accepted`, `Preparing`, `Ready`, `Completed`, `Cancelled`.

#### 1. `POST /api/orders`
- **Access:** Student Only (`Bearer <studentToken>`)
- **Note:** Backend fetches live prices from MongoDB, blocks unavailable items, and computes `totalPrice` and `quantity`.
- **Request Body:**
```json
{
  "items": [
    {
      "foodId": "<food_id>",
      "quantity": 2
    }
  ]
}
```
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "order": {
    "_id": "6756...",
    "userId": { "_id": "...", "name": "Rohan Verma", "email": "..." },
    "items": [
      { "foodId": { "_id": "..." }, "name": "Masala Dosa", "price": 60, "quantity": 2 }
    ],
    "quantity": 2,
    "totalPrice": 120,
    "status": "Pending",
    "createdAt": "2026-12-09T10:05:00.000Z"
  }
}
```

#### 2. `GET /api/orders`
- **Access:** Protected
- **Behavior:** Returns only logged-in student's orders for `student`, or all orders for `admin`.
- **Response (`200 OK`):** `{ "success": true, "count": 1, "orders": [...] }`

#### 3. `GET /api/orders/:id`
- **Access:** Protected (Order owner student or Admin)
- **Response (`200 OK`):** `{ "success": true, "order": { ... } }`

#### 4. `PUT /api/orders/:id`
- **Access:** Admin Only (`Bearer <adminToken>`)
- **Request Body:**
```json
{
  "status": "Accepted"
}
```
- **Response (`200 OK`):** `{ "success": true, "message": "Order status updated to 'Accepted'", "order": { ... } }`

#### 5. `DELETE /api/orders/:id`
- **Access:** Protected (Order owner student or Admin)
- **Behavior:** Cancels eligible orders (`Pending` or `Accepted`) by setting status to `Cancelled`.
- **Response (`200 OK`):** `{ "success": true, "message": "Order cancelled successfully", "order": { "status": "Cancelled", ... } }`

---

## Postman Practical Demonstration Guide

1. Open Postman and import:
   - `postman/Canteen_API_Collection.json`
   - `postman/Canteen_Local_Environment.json`
2. Select the **Canteen Local Environment** from the top-right environment selector.
3. Ensure the backend server is running at `http://localhost:5001`.
4. Open **Collection Runner** (or click through folders 1 -> 5 sequentially):
   - **Folder 1 (`1. Authentication APIs`):** Registers student & admin, logs in both, automatically saves `studentToken` & `adminToken`, and verifies profile.
   - **Folder 2 (`2. Food Management APIs`):** Fetches menu (saves `foodId` & `orderFoodId`), fetches single item, adds a new item as admin, updates its price, and deletes the test item.
   - **Folder 3 (`3. Order Management APIs`):** Places an order as student (saves `orderId`), views student orders, views all orders as admin, views single order, updates status to `Accepted` as admin, and cancels the eligible order as student.
   - **Folder 4 (`4. Unauthorized Access Tests`):** Demonstrates `403 Forbidden` when student tries admin actions (e.g. adding food) and `401 Unauthorized` for missing/invalid tokens.
   - **Folder 5 (`5. Validation and Error Tests`):** Demonstrates `400`, `401`, `404`, and `409` handling for invalid inputs, invalid MongoDB ObjectIds, missing items, unavailable food ordering, and duplicate emails.
