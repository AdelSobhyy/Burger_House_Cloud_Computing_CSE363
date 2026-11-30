# Burger House NoSQL Web Application

Burger House is a full-stack restaurant web application built with React, Node.js, Express, and MongoDB. The project was developed as a NoSQL-powered web application course project, with MongoDB used as the main data storage solution for authentication, orders, reservations, feedback, profile management, and admin monitoring.

## Project Idea

This application represents an online burger restaurant system where users can:

- create an account and log in
- browse the menu
- place food orders
- create, update, and delete reservations
- send, update, and delete feedback
- manage their profile and account

The system also includes a separate admin portal where an administrator can:

- monitor users
- delete user accounts
- monitor orders
- change order status
- view reservations
- view feedback
- delete records when needed

## Why MongoDB / NoSQL

MongoDB was selected because:

- it provides flexible document-based storage
- it is suitable for fast-changing application data
- it works well for nested structures like order items
- it simplifies storing related user activity such as orders, reservations, and feedback
- it supports quick development for modern web applications

Examples of NoSQL data usage in this project:

- `users` collection for authentication and roles
- `orders` collection with embedded ordered items
- `reservations` collection for booking records
- `feedback` collection for customer reviews
- `accountdeletions` collection for deletion reasons

## Main Features

### User Features

- user signup and login
- JWT-based session handling
- menu browsing and food ordering
- full order CRUD for the logged-in user
- full reservation CRUD for the logged-in user
- full feedback CRUD for the logged-in user
- profile page to:
  - update full name
  - update email
  - update password
  - delete account with password confirmation and deletion reason

### Admin Features

- separate admin portal
- admin-only route protection
- modern admin dashboard with summary cards
- view all orders
- update order status
- delete orders
- view and delete reservations
- view and delete feedback
- view users, roles, and login status
- delete non-admin user accounts and related user activity

### UI / UX Features

- modern dark/yellow themed restaurant interface
- responsive layouts across home, about, menu, reservation, feedback, profile, auth, contact, and admin pages
- custom in-app alert toasts for action results
- browser tab branding updated to Burger House with a burger favicon
- 12-hour time formatting with AM/PM in displayed values
- reservation validation for past dates and past times on the current day
- modern account deletion confirmation UI

## Tech Stack

### Frontend

- React
- React Router
- Axios
- Bootstrap

### Backend

- Node.js
- Express
- Mongoose
- JWT
- bcryptjs
- dotenv

### Database

- MongoDB

## Project Structure

```text
Burger_House_Project/
|-- src/
|   |-- assets/
|   |-- components/
|   |-- pages/
|   |-- utils/
|   |-- App.js
|   |-- App.css
|   `-- index.js
|-- backend/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- tests/
|   |-- utils/
|   |-- config.js
|   |-- server.js
|   `-- .env.example
|-- docs/
|   |-- Project-Documentation.md
|   |-- Project-Proposal.md
|   |-- System-Design.md
|   `-- Presentation-Outline.md
|-- public/
|-- package.json
`-- README.md
```

## Environment Variables

Backend configuration is stored in `backend/.env`.
Frontend API configuration is stored in a root `.env` file.

Example:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/authDB
JWT_SECRET=your_jwt_secret_here
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password_here
ADMIN_NAME=Admin User
```

A template is provided in:

```text
backend/.env.example
```

Frontend example:

```env
REACT_APP_API_URL=http://localhost:5000
```

A template is provided in:

```text
.env.example
```

## Installation

### 1. Install frontend dependencies

From the project root:

```cmd
npm install
```

### 2. Install backend dependencies

From the backend folder:

```cmd
cd backend
npm install
```

### 3. Configure environment variables

Update:

```text
backend/.env
```

with your MongoDB connection string and preferred admin credentials.

Also create:

```text
.env
```

and set the frontend API base URL if needed.

## Running the Project

### Option 1: Run frontend and backend together

From the project root:

```cmd
npm run dev
```

### Option 2: Run separately

Frontend:

```cmd
npm start
```

Backend:

```cmd
cd backend
npm run dev
```

## Default URLs

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

The frontend reads its backend URL from `REACT_APP_API_URL`.

## Default Admin Account

The backend seeds one admin user automatically if it does not already exist.

Admin values come from `backend/.env`:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_NAME`

## CRUD Coverage

### Orders

- create order
- read current user's orders
- update order items and notes
- delete order

### Reservations

- create reservation
- read current user's reservations
- update reservation
- delete reservation

### Feedback

- create feedback
- read current user's feedback
- update feedback
- delete feedback
- feedback message is flexible and not restricted by a minimum length

### Profile

- read current user profile
- update name, email, and password
- delete account with confirmation

## Security Notes

Current security improvements included:

- JWT authentication
- protected routes
- admin-only route protection
- password hashing with bcrypt
- sensitive backend config moved to `.env`
- backend validation for auth, orders, reservations, feedback, and profile updates

Possible future improvements:

- rate limiting
- tighter CORS policy
- route-level integration tests

## Testing / Verification

Current verification performed during development:

- frontend production build using:

```cmd
npm run build
```

- backend automated validation tests using:

```cmd
cd backend
npm test
```

Current automated test coverage includes:

- signup validation
- profile update validation
- reservation validation
- feedback validation
- order total and order validation rules

## Documentation Deliverables

Project documents are included in the `docs/` folder:

- [docs/Project-Documentation.md](docs/Project-Documentation.md)
- [docs/Project-Proposal.md](docs/Project-Proposal.md)
- [docs/System-Design.md](docs/System-Design.md)
- [docs/Presentation-Outline.md](docs/Presentation-Outline.md)

## Important Notes

- existing users created before the `name` field was added may need to update their profile once so their full name appears in the navbar
- `npm run dev` now uses `nodemon` for the backend so backend code changes reload automatically during development
- MongoDB must be running locally unless `MONGO_URI` points to another database server
- the backend requires all values in `backend/.env`; it will not start if required environment variables are missing

## Future Improvements

- add a visual architecture diagram image to the submission
- improve admin portal layout with sidebar navigation
- add better loading states and confirmation modals
- expand automated tests to cover routes and frontend behavior

## Author / Course Context

This project was prepared as a course project for building a NoSQL-powered web application and demonstrates:

- NoSQL database integration
- CRUD operations
- authentication and authorization
- user/admin separation
- frontend/backend integration
