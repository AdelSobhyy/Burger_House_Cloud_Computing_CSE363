# Project Documentation

## Project Name

Burger House NoSQL Web Application

## 1. Project Objectives

The main objective of this project is to build a full-stack restaurant web application that demonstrates how a NoSQL database can be used for data storage, retrieval, authentication, and CRUD operations.

The project objectives are:

- understand how MongoDB differs from traditional relational databases
- design a web application architecture that connects a frontend, backend, and NoSQL database
- implement user authentication and protected user actions
- implement CRUD operations for restaurant-related data
- use document-based data modeling for users, orders, reservations, feedback, and account deletion records
- provide a separate admin portal for monitoring and managing system data
- apply backend validation and basic security practices
- test important validation logic and verify the frontend production build

## 2. Project Overview

Burger House is an online burger restaurant system. Customers can create accounts, log in, browse the menu, place orders, reserve tables, send feedback, and manage their profile. Administrators can view users, manage orders, review reservations, view feedback, and delete records when necessary.

The system uses MongoDB as the NoSQL database. MongoDB was selected because it stores flexible JSON-like documents and works well with JavaScript-based full-stack development.

## 3. Technologies Used

### Frontend

- React
- React Router
- Axios
- Bootstrap
- HTML
- CSS
- JavaScript

### Backend

- Node.js
- Express
- Mongoose
- JWT
- bcryptjs
- dotenv

### Database

- MongoDB

## 4. System Architecture

The application follows a three-layer architecture:

```text
React Frontend -> Express Backend API -> MongoDB Database
```

The frontend displays pages and sends HTTP requests using Axios. The backend receives requests, validates data, checks authentication, applies authorization rules, and communicates with MongoDB through Mongoose models.

Main architecture layers:

- frontend layer: React pages, components, forms, navigation, and user interface
- backend layer: Express routes, middleware, validation, authentication, and CRUD logic
- database layer: MongoDB collections for application data

## 5. Design Decisions

### MongoDB as the Main Database

MongoDB was chosen because the project data fits naturally into document structures. Restaurant orders can contain embedded item lists, and each feature can be stored in its own collection without requiring a rigid relational schema.

### Separate Collections

The project uses separate MongoDB collections for the main entities:

- `users`
- `orders`
- `reservations`
- `feedback`
- `accountdeletions`

This keeps each type of data organized and easier to manage.

### Embedded Order Items

Order items are stored inside the order document as an embedded array. This is suitable because order items belong directly to one order and are usually retrieved together with that order.

### Backend Validation

Validation is handled in the backend before saving data to MongoDB. This improves data quality and prevents invalid records from being stored.

### JWT Authentication

JWT tokens are used to protect user routes. After login, the frontend stores the token and sends it with protected API requests.

### Admin Authorization

Admin-only routes use middleware to check that the logged-in user has the `admin` role. This separates normal user features from admin management features.

## 6. Implementation Details

### Frontend Implementation

The frontend is built with React. It includes pages for:

- home
- about
- menu
- reservation
- feedback
- login
- signup
- profile
- admin dashboard
- contact
- success page

Shared frontend utilities handle API requests, session handling, authentication helpers, date/time formatting, and custom alert messages.

### Backend Implementation

The backend is built with Express and organized into:

- `routes/` for API endpoints
- `models/` for Mongoose schemas
- `middleware/` for authentication and admin protection
- `utils/` for validation logic
- `config.js` for environment configuration
- `server.js` for server setup and MongoDB connection

### Main API Features

Authentication:

- register user
- login user
- logout user
- get current profile
- update profile
- delete account

Orders:

- create order
- read current user's orders
- update order
- delete order
- admin update order status
- admin delete order

Reservations:

- create reservation
- read current user's reservations
- update reservation
- delete reservation
- admin view and delete reservations

Feedback:

- create feedback
- read current user's feedback
- update feedback
- delete feedback
- admin view and delete feedback

Admin:

- view dashboard data
- view users
- delete non-admin users
- manage orders, reservations, and feedback

## 7. CRUD Operations

The project demonstrates CRUD operations using MongoDB and Mongoose.

| Feature | Create | Read | Update | Delete |
| --- | --- | --- | --- | --- |
| Orders | Yes | Yes | Yes | Yes |
| Reservations | Yes | Yes | Yes | Yes |
| Feedback | Yes | Yes | Yes | Yes |
| Profile | Account creation | Profile view | Profile update | Account deletion |
| Admin Records | No direct create | Dashboard view | Order status update | Delete records |

## 8. Security Considerations

Security practices included in the project:

- password hashing using bcryptjs
- JWT-based authentication
- protected backend routes
- admin-only middleware
- environment variables for sensitive configuration
- backend validation for user input
- account deletion requires password confirmation
- admin cannot delete protected admin accounts through normal user deletion

Possible future improvements:

- add rate limiting
- make CORS more restrictive for deployment
- add database integration tests
- add stronger production logging and monitoring

## 9. Testing and Debugging

The backend includes automated validation tests for important input rules.

Current backend tests cover:

- signup validation
- password strength validation
- profile update validation
- reservation validation
- feedback validation
- order total calculation
- order validation

Frontend verification is done using the production build command to confirm that the React application compiles successfully.

## 10. Running the Project

### Step 1: Install Frontend Dependencies

From the project root:

```cmd
npm install
```

### Step 2: Install Backend Dependencies

From the backend folder:

```cmd
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create or update `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/authDB
JWT_SECRET=your_jwt_secret_here
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password_here
ADMIN_NAME=Admin User
```

Create or update root `.env`:

```env
REACT_APP_API_URL=http://localhost:5000
```

### Step 4: Run Frontend and Backend Together

From the project root:

```cmd
npm run dev
```

### Step 5: Run Separately

Frontend:

```cmd
npm start
```

Backend:

```cmd
cd backend
npm run dev
```

Default URLs:

- frontend: `http://localhost:3000`
- backend: `http://localhost:5000`

## 11. Testing the Project

Run the frontend production build:

```cmd
npm run build
```

Run backend validation tests:

```cmd
cd backend
npm test
```

Expected result:

- frontend build compiles successfully
- backend tests pass

## 12. Project Outcomes

The final project successfully demonstrates:

- a full-stack NoSQL-powered web application
- MongoDB document-based data modeling
- CRUD operations across multiple features
- authentication and authorization
- admin and user role separation
- backend validation
- responsive frontend pages
- project documentation and presentation preparation

## 13. Conclusion

Burger House meets the main goals of a NoSQL web application course project. It combines frontend development, backend API design, MongoDB database integration, security practices, CRUD functionality, and documentation into one complete application.
