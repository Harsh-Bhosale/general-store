# 🛒 General Store — Online Grocery Website

A fully-featured, responsive grocery store web application with separate Customer and Admin panels, built with **Node.js + Express** backend and **SQLite** database.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd general-store
npm install
```

### 2. Seed the Database (Sample Data)
```bash
npm run seed
```
This creates the SQLite database and populates it with:
- **30 sample products** across 6 categories
- **1 admin account** (admin@generalstore.com / admin123)
- **2 customer accounts** (john@example.com / customer123)

### 3. Start the Server
```bash
npm start
```

### 4. Open in Browser
```
http://localhost:3000
```

---

## 🔐 Login Credentials

| Role     | Email                     | Password    |
|----------|---------------------------|-------------|
| Admin    | admin@generalstore.com    | admin123    |
| Customer | john@example.com          | customer123 |
| Customer | jane@example.com          | customer123 |

---

## 📁 Project Structure

```
general-store/
├── server.js                   # Main Express app & routes
├── package.json
├── database/
│   ├── db.js                   # SQLite schema & connection
│   ├── seed.js                 # Sample data seeder
│   └── store.db                # Generated SQLite database (after seed)
├── middleware/
│   └── auth.js                 # JWT authentication middleware
├── routes/
│   ├── auth.js                 # /api/auth/* (login, register)
│   ├── products.js             # /api/products/* (CRUD)
│   ├── cart.js                 # /api/cart/* (add, update, remove)
│   └── orders.js               # /api/orders/* (place, list, status)
├── public/
│   ├── css/
│   │   └── main.css            # Global design system
│   ├── js/
│   │   └── utils.js            # Shared auth/API/toast utilities
│   └── images/
│       └── default-product.png
└── views/
    ├── index.html              # Landing page
    ├── login.html              # Login (Customer/Admin tabs)
    ├── register.html           # Registration
    ├── customer/
    │   ├── shop.html           # Product browsing
    │   ├── cart.html           # Shopping cart
    │   ├── checkout.html       # Multi-step checkout
    │   └── orders.html         # Order history
    └── admin/
        ├── dashboard.html      # Stats & overview
        ├── products.html       # Product management
        └── orders.html         # Order management
```

---

## ✨ Features

### 🧑 Customer Panel
- Browse all grocery products with rich cards
- **Search** by name/description + **filter** by category, price, and stock
- **Out of Stock** badge shown prominently; Add to Cart disabled
- Add products to cart with real-time quantity updates
- Cart with quantity controls and automatic total calculation
- **3-step Checkout**: Delivery → Payment → Review
- Payment options: **Cash on Delivery** + **Mock Online Payment**
- Order history with real-time status tracking

### ⚙️ Admin Panel
- Dashboard with live stats (revenue, orders, customers, out-of-stock count)
- Full **CRUD** for products (name, category, price, stock, description, image URL)
- Image URL preview in the product form
- View all customer orders with filtering
- **Inline order status updates** (pending → processing → shipped → delivered)
- Detailed order view modal (customer info, items, address, payment)

### 🔒 Authentication & Authorization
- JWT tokens stored in localStorage
- Role-based guards: customers cannot access `/admin/*`, admins cannot access `/shop`
- Automatic redirect on login based on role
- Token expiry handled gracefully (auto-logout)

### 📦 Inventory Management
- Stock deducted automatically on order placement
- Out-of-stock products show overlay badge and disabled Add to Cart
- Low stock warning (≤ 5 units) shown to customers and admins

---

## 🛠️ API Reference

### Auth
| Method | Endpoint          | Description       |
|--------|-------------------|-------------------|
| POST   | /api/auth/register | Register new user |
| POST   | /api/auth/login    | Login user        |
| GET    | /api/auth/me       | Get current user  |

### Products
| Method | Endpoint           | Auth Required | Description        |
|--------|--------------------|---------------|--------------------|
| GET    | /api/products      | No            | List all products  |
| GET    | /api/products/:id  | No            | Get single product |
| POST   | /api/products      | Admin only    | Create product     |
| PUT    | /api/products/:id  | Admin only    | Update product     |
| DELETE | /api/products/:id  | Admin only    | Delete product     |

### Cart
| Method | Endpoint       | Auth Required | Description     |
|--------|----------------|---------------|-----------------|
| GET    | /api/cart      | Customer      | Get cart        |
| POST   | /api/cart      | Customer      | Add item        |
| PUT    | /api/cart/:id  | Customer      | Update quantity |
| DELETE | /api/cart/:id  | Customer      | Remove item     |
| DELETE | /api/cart      | Customer      | Clear cart      |

### Orders
| Method | Endpoint                  | Auth Required | Description        |
|--------|---------------------------|---------------|--------------------|
| POST   | /api/orders               | Customer      | Place order        |
| GET    | /api/orders               | Customer/Admin| List orders        |
| GET    | /api/orders/:id           | Customer/Admin| Order detail       |
| PUT    | /api/orders/:id/status    | Admin only    | Update status      |
| GET    | /api/orders/stats/summary | Admin only    | Dashboard stats    |

---

## 🧰 Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Runtime    | Node.js                 |
| Framework  | Express.js v4           |
| Database   | SQLite (better-sqlite3) |
| Auth       | JWT (jsonwebtoken)      |
| Passwords  | bcryptjs (salt=10)      |
| Frontend   | HTML5, CSS3, Vanilla JS |
| Fonts      | Google Fonts (Inter)    |

---

## 🖥️ Environment Variables (Optional)

Create a `.env` file in the `general-store/` directory:
```
PORT=3000
JWT_SECRET=your_custom_secret_here
```

---

## 📝 Notes

- The SQLite database file (`store.db`) is created in the `database/` folder on first seed.
- Run `npm run seed` only once, or delete `store.db` to re-seed fresh.
- Product images use Unsplash URLs — internet connection needed for them to load.
- The online payment option is a **mock/demo** — no real transactions occur.
