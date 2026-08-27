# Medicine E-Commerce Web Application (Apothecary)

A full-stack premium medicine e-commerce application styled with rich glassmorphism aesthetics, secure JWT token sessions, custom prescription uploads, and integrated Razorpay payments.

## Features

- **Customer Flow**: Home Category exploration -> Filter and Catalogue Search -> Medicine Details -> Cart increments -> Protected Checkout -> Prescription Check -> Simulated/Razorpay checkout -> Realtime Delivery Tracker.
- **Admin Flow**: Key Business Analytics Dashboard -> Medicine Inventory management (CRUD) -> Prescription validation approvals -> Customer database.
- **Sandbox Fallback Mode**: If running locally without Razorpay/Cloudinary active API credentials, the system automatically uses sandbox mocks for payments and local storage directories for image uploads.

## Project Structure

```text
medicine-ecommerce/
├── frontend/
│   ├── src/
│   │   ├── components/       # Layout features (Navbar, Footer, Protected routes)
│   │   ├── pages/            # Customer interfaces (Home, Catalog, Details, Cart, Profile)
│   │   ├── admin/            # Admin interfaces (Dashboard, Inventory CRUD, Rx approval)
│   │   ├── context/          # State managers (Auth & Cart contexts)
│   │   ├── services/         # Central api.js client (Axios configuration)
│   │   ├── App.jsx           # Main routing map
│   │   └── main.jsx
│   └── package.json
└── backend/
    ├── config/               # db.js Mongoose adapter
    ├── controllers/          # Business logic handlers
    ├── middleware/           # JWT protected checks & Admin locks
    ├── models/               # MongoDB Schemas (User, Medicine, Cart, Order, Prescription)
    ├── routes/               # API Router maps
    ├── server.js             # Express application initialization
    └── package.json
```

## Setup & Execution

### 1. MongoDB Database
Ensure you have MongoDB running locally on your machine:
```bash
# Default connection string configured:
mongodb://127.0.0.1:27017/medicine_db
```

### 2. Run Backend Server
Configure variables inside `backend/.env` if you have Cloudinary/Razorpay keys. Otherwise, the local sandbox fallback is activated automatically.

```bash
cd backend
npm install
npm run dev     # Runs on http://localhost:5000
```

### 3. Run Frontend Dev Server
Ensure the backend is online so API requests sync properly.

```bash
cd frontend
npm install
npm run dev     # Runs on http://localhost:5173
```

## Admin Seed Notice
The backend includes a auto-seeding system:
- When fetching the medicine list for the first time, it seeds realistic medicine records if the database collection is empty.
- The **first user account registered** on the platform is automatically designated as an **Administrator** to simplify configuration.
# frameworksassigement2
