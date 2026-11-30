# System Design

## Architecture Overview

The Burger House system follows a three-layer web application architecture:

1. Frontend layer
2. Backend/API layer
3. Database layer

The frontend is built with React and communicates with the backend using HTTP requests through Axios. The backend is built with Node.js and Express and handles authentication, authorization, validation, and CRUD logic. MongoDB is used as the NoSQL database, accessed through Mongoose models.

## High-Level Architecture Diagram

```text
+-------------------+        HTTP / JSON        +-----------------------+        Mongoose        +------------------+
|   User / Admin    | -----------------------> |  Express API Server   | --------------------> |     MongoDB      |
|  React Frontend   | <----------------------- |  Auth + CRUD + Admin  | <-------------------- |   NoSQL Storage  |
+-------------------+        API Response       +-----------------------+       Query Result     +------------------+
```

## Main Frontend Components

The frontend is responsible for:

- rendering pages for users and admins
- handling form input
- sending API requests
- storing JWT tokens in session storage
- protecting routes on the client side

Main frontend areas:

- authentication pages
- home, about, contact, and success pages
- order management
- reservation management
- feedback management
- profile settings
- admin dashboard
- shared in-app alert toast notifications

## Main Backend Components

The backend is responsible for:

- exposing REST-style API routes
- validating requests
- authenticating users using JWT
- enforcing admin-only access where required
- reading and writing data in MongoDB
- seeding the admin account

Main backend modules:

- `routes/`
- `models/`
- `middleware/`
- `utils/`
- `config.js`

## Database Design

MongoDB stores the application data in separate collections.

Main collections:

- `users`
- `orders`
- `reservations`
- `feedback`
- `accountdeletions`

## Data Model Design

### Users Collection

Stores authentication and profile data:

- name
- email
- password
- role
- isLoggedIn
- lastLogin

Purpose:

- supports authentication
- supports user/admin separation
- supports profile management

### Orders Collection

Stores customer food orders:

- userId
- userEmail
- items
- notes
- status
- total
- createdAt

The `items` field is embedded as an array of item documents. This is a strong fit for a document database because order items naturally belong inside the parent order.

### Reservations Collection

Stores table reservation records:

- userId
- userEmail
- name
- email
- date
- time
- guests
- createdAt

### Feedback Collection

Stores customer feedback:

- userId
- userEmail
- name
- email
- message
- rating
- createdAt

### AccountDeletions Collection

Stores account deletion reasons:

- userEmail
- reason
- deletedAt

This supports traceability for account removal activity.

## API Route Design

### Authentication Routes

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `PUT /auth/me`
- `DELETE /auth/me`

### Order Routes

- `POST /order/new`
- `GET /order/mine`
- `PUT /order/:id`
- `DELETE /order/:id`

### Reservation Routes

- `POST /reservation/new`
- `GET /reservation/mine`
- `PUT /reservation/:id`
- `DELETE /reservation/:id`

### Feedback Routes

- `POST /feedback/new`
- `GET /feedback/mine`
- `PUT /feedback/:id`
- `DELETE /feedback/:id`

### Admin Routes

- `GET /admin/dashboard`
- `PUT /admin/orders/:id`
- `DELETE /admin/orders/:id`
- `DELETE /admin/reservations/:id`
- `DELETE /admin/feedback/:id`
- `DELETE /admin/users/:id`

## Authentication and Authorization Design

### Authentication Flow

When a user logs in:

- credentials are checked against MongoDB
- password is verified using bcrypt
- a JWT token is created
- the token is stored in session storage on the frontend

### Authorization Rules

Protected routes require:

- a valid bearer token
- a valid authenticated user

Admin-only routes require:

- a valid bearer token
- a valid authenticated user
- a user role equal to `admin`

This is enforced using backend middleware.

## Validation Design

Input validation is handled in backend utility logic before data is stored.

Validation currently covers:

- valid email format
- strong passwords
- reservation guest limits
- reservation date not before today
- reservation time format
- reservation time not before the current time for same-day bookings
- feedback rating range
- valid order items
- order total consistency
- profile update rules

This reduces invalid or inconsistent data in MongoDB.

## Configuration Design

Sensitive backend configuration is stored in `backend/.env`.

The backend requires:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_NAME`

The backend will not start if any required environment variable is missing.

## Admin Portal Design

The admin portal is separated from the normal user experience.

Admin users:

- log in with an admin account
- are redirected to `/admin`
- do not use the normal public app flow as their main interface

The dashboard provides:

- summary cards
- order monitoring
- status updates
- reservation review
- feedback review
- user list access
- protected admin account records
- deletion of non-admin users together with their related orders, reservations, and feedback

## Interaction Flow Diagrams

### Standard User Request Flow

```text
User
  |
  v
React Page
  |
  v
Axios Request
  |
  v
Express Route
  |
  v
Auth Middleware (if protected)
  |
  v
Validation Logic
  |
  v
Mongoose Model
  |
  v
MongoDB
```

### Authentication Flow

```text
User Login
  |
  v
Frontend Login Form
  |
  v
POST /auth/login
  |
  v
Email + Password Check
  |
  v
JWT Token Created
  |
  v
Token Stored in Session Storage
  |
  v
Protected Requests Use Bearer Token
```

### Admin Flow

```text
Admin Login
  |
  v
JWT Includes Admin Role
  |
  v
Frontend Redirects to /admin
  |
  v
Admin API Request
  |
  v
Auth Middleware
  |
  v
Admin Middleware
  |
  v
Dashboard Action on MongoDB Data
```

## NoSQL Design Justification

MongoDB is suitable for this project because:

- the system stores multiple independent but related document types
- user activity such as orders, reservations, and feedback is naturally modeled as collections
- order items work well as embedded subdocuments
- the schema can evolve more easily during development than a rigid relational design

This makes the project a practical example of a NoSQL-powered web application.

## Conclusion

The system design supports the project requirements by combining:

- a modern React frontend
- a structured Express backend
- MongoDB as the NoSQL database
- document-oriented data modeling
- CRUD functionality
- authentication and admin separation
- environment-based frontend API configuration
- responsive page design and custom in-app notifications

This architecture is appropriate for a course project and demonstrates practical NoSQL-powered web application design.
