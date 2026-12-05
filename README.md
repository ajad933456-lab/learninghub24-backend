# LearningHub24 — Backend API

> Production-grade Express.js REST API for an ed-tech marketplace connecting students with teachers.

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)
- Firebase project with Email/Password authentication enabled
- Razorpay account (for payment features)

### Installation

```bash
# 1. Clone the repository and enter the backend directory
cd learninghub24-backend

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Fill in your actual values in .env

# 4. Seed the database (creates admin user + 3 plans)
npm run seed

# 5. Start the development server
npm run dev
```

The server will start on `http://localhost:5000`.  
Swagger UI will be available at `http://localhost:5000/api/docs`.

---

## 📦 Tech Stack

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Authentication | Firebase Admin SDK |
| Validation | Joi |
| Payments | Razorpay |
| Security | Helmet, CORS, express-rate-limit, express-mongo-sanitize, hpp, xss-clean |
| Logging | Morgan + Winston |
| Documentation | Swagger (swagger-jsdoc + swagger-ui-express) |
| Testing | Jest + Supertest + mongodb-memory-server |

---

## 🔑 Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `CORS_ORIGIN` | Allowed frontend origin |
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `FIREBASE_CLIENT_EMAIL` | Firebase Admin SDK client email |
| `FIREBASE_PRIVATE_KEY` | Firebase Admin SDK private key (keep `\n` escaping) |
| `RAZORPAY_KEY_ID` | Razorpay API key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay API key secret |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook secret |
| `ADMIN_EMAIL` | Admin user email (for seed script) |
| `ADMIN_FIREBASE_UID` | Admin user's Firebase UID (create this user in Firebase Console first) |
| `ADMIN_FULL_NAME` | Admin display name |

---

## 🗂️ Folder Structure

```
learninghub24-backend/
├── src/
│   ├── app.js                 # Express app configuration
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   ├── firebase.js        # Firebase Admin SDK init
│   │   ├── logger.js          # Winston logger
│   │   ├── razorpay.js        # Razorpay instance
│   │   └── swagger.js         # Swagger spec
│   ├── models/
│   │   ├── User.js
│   │   ├── StudentProfile.js
│   │   ├── TeacherProfile.js
│   │   ├── Query.js
│   │   ├── Plan.js
│   │   ├── Payment.js
│   │   ├── EnquiryTransaction.js
│   │   ├── ContactUnlock.js
│   │   ├── Course.js
│   │   ├── Review.js
│   │   └── Notification.js
│   ├── controllers/           # HTTP layer (thin, delegates to services)
│   ├── services/              # Business logic
│   ├── routes/                # Express routers + Swagger JSDoc
│   ├── middlewares/
│   │   ├── verifyFirebaseToken.js
│   │   ├── restrictTo.js
│   │   ├── requireActiveProfile.js
│   │   ├── validate.js
│   │   └── globalErrorHandler.js
│   ├── validators/            # Joi schemas (one per resource)
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── catchAsync.js
│   │   ├── apiResponse.js
│   │   └── pagination.js
│   ├── seed/
│   │   └── seed.js
│   └── __mocks__/
│       └── firebase-admin.js
├── __tests__/
│   ├── auth.test.js
│   ├── student.test.js
│   ├── teacher.test.js
│   ├── query.test.js
│   └── admin.test.js
├── logs/                      # Auto-created by Winston
├── server.js
├── jest.config.js
├── .env
├── .env.example
├── .gitignore
└── package.json
```

---

## 🌐 API Overview

All API responses follow this format:

```json
{
  "success": true,
  "message": "Descriptive message",
  "data": {},
  "errors": null
}
```

### Base URL
```
http://localhost:5000/api
```

### Authentication
Pass the Firebase ID Token in the Authorization header:
```
Authorization: Bearer <firebase-id-token>
```

---

## 📋 Endpoints Summary

### Auth
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/sync` | Sync Firebase user with MongoDB (call after login) |
| `GET` | `/api/auth/me` | Get current user profile |

### Student Profile
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/students/profile` | Create/update student profile |
| `GET` | `/api/students/profile` | Get own profile |
| `GET` | `/api/students/:userId/profile` | Get a student's public profile |

### Teacher Profile
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/teachers/profile` | Create/update teacher profile (triggers pending_approval) |
| `GET` | `/api/teachers/profile` | Get own profile |
| `GET` | `/api/teachers/credits` | Get enquiry credit balance |
| `GET` | `/api/teachers/:userId/profile` | Get public approved teacher profile |

### Queries
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/queries` | Create a learning query (student) |
| `GET` | `/api/queries/my` | Get own queries (student) |
| `GET` | `/api/queries/browse` | Browse open queries (teacher — excludes already contacted) |
| `GET` | `/api/queries/:id` | Get a single query |
| `PATCH` | `/api/queries/:id` | Update a query (student: own only) |
| `DELETE` | `/api/queries/:id` | Delete a query (student: own only) |
| `POST` | `/api/queries/:id/unlock` | Unlock student contact (teacher, costs 1 credit) |

### Plans
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/plans` | List active credit plans (public) |

### Payments
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/payments/create-order` | Create Razorpay order for plan purchase |
| `POST` | `/api/payments/verify` | Verify payment and credit teacher |
| `POST` | `/api/payments/webhook` | Razorpay webhook handler |
| `GET` | `/api/payments/my` | Teacher's payment history |
| `GET` | `/api/payments/credits/history` | Credit transaction ledger |

### Public Payments (no auth)
Used by the header "Pay Now" modal and the shareable `/pay-now` page on the frontend.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/public/payments/create-order` | Create a guest Razorpay order. Body: `amount` (₹), `fullName`, `email`, `phone`, optional `includeGst` (default `true` adds 18% GST; `false` charges exactly `amount`, as `/pay-now` does) |
| `POST` | `/api/public/payments/verify` | Verify a guest payment's Razorpay signature and mark it paid |

### Courses
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/courses` | Public course listing with filters |
| `POST` | `/api/courses` | Create a course (teacher) |
| `GET` | `/api/courses/my` | Teacher's own courses |
| `GET` | `/api/courses/:id` | Get single course |
| `PATCH` | `/api/courses/:id` | Update course (teacher: own) |
| `DELETE` | `/api/courses/:id` | Delete course (teacher: own) |

### Reviews
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/reviews` | Submit a review (student only) |
| `GET` | `/api/reviews?teacher=:id` | Get reviews for a teacher |

### Notifications
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/notifications` | Get notifications |
| `PATCH` | `/api/notifications/read-all` | Mark all as read |
| `PATCH` | `/api/notifications/:id/read` | Mark one as read |

### Admin (all require admin role)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/dashboard/stats` | Platform statistics |
| `GET` | `/api/admin/teachers/pending` | Pending teacher approvals |
| `PATCH` | `/api/admin/teachers/:id/approve` | Approve a teacher |
| `PATCH` | `/api/admin/teachers/:id/reject` | Reject a teacher |
| `GET` | `/api/admin/users` | List all users |
| `GET` | `/api/admin/users/:id` | Get user by ID |
| `PATCH` | `/api/admin/users/:id/toggle-status` | Activate/deactivate user |
| `GET/POST/PATCH/DELETE` | `/api/admin/plans` | Plans CRUD |
| `GET` | `/api/admin/payments` | All payments |
| `GET` | `/api/admin/queries` | All queries |
| `PATCH` | `/api/admin/queries/:id/moderate` | Moderate a query |
| `GET/PATCH/DELETE` | `/api/admin/courses` | Admin course management |

---

## 👤 User Roles & Profile Status Flow

```
Roles: admin | teacher | student

Student profileStatus flow:
  pending_details → (POST /students/profile) → active

Teacher profileStatus flow:
  pending_details → (POST /teachers/profile) → pending_approval → (admin approve) → active
                                                                 → (admin reject) → rejected
```

---

## 💳 Enquiry Credit Flow

1. Teacher views available plans: `GET /api/plans`
2. Teacher creates order: `POST /api/payments/create-order`
3. Frontend completes Razorpay checkout
4. Teacher verifies payment: `POST /api/payments/verify`
5. Credits added to teacher's `TeacherProfile.enquiryCreditsBalance`
6. Teacher browses queries: `GET /api/queries/browse`
7. Teacher unlocks contact: `POST /api/queries/:id/unlock` (deducts 1 credit)
8. Student receives notification, teacher sees full contact info

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

Tests use `mongodb-memory-server` for an in-memory MongoDB instance and a Jest manual mock for Firebase Admin SDK. No real Firebase or MongoDB connection is needed.

---

## 📝 Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start development server with nodemon |
| `npm start` | Start production server |
| `npm run seed` | Seed admin user and plans |
| `npm test` | Run all tests |
| `npm run test:coverage` | Run tests with coverage report |

---

## 🔒 Security Features

- **Helmet** — HTTP security headers
- **CORS** — Configurable allowed origins
- **express-rate-limit** — 100 req/15min per IP (configurable)
- **express-mongo-sanitize** — NoSQL injection prevention
- **xss-clean** — XSS attack prevention
- **hpp** — HTTP parameter pollution prevention
- **Firebase ID Token** — All protected routes verified server-side

---

## 📖 API Documentation

Interactive Swagger UI available at:
```
http://localhost:5000/api/docs
```

All endpoints include request/response schemas and authentication requirements.
