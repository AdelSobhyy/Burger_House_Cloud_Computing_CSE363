# Presentation Outline

## Slide 1: Title

**Burger House NoSQL Web Application**

- Course project for building a NoSQL-powered web application
- Built with React, Node.js, Express, and MongoDB

Suggested speaking line:
This project is a full-stack restaurant system called Burger House, built to demonstrate how a NoSQL database can power a modern web application.

## Slide 2: Project Idea

- Online burger restaurant web application
- Customers can:
  - sign up and log in
  - place orders
  - reserve tables
  - leave feedback
  - manage their profile
- Admin can monitor users and manage restaurant activity

Suggested speaking line:
The idea was to create a restaurant platform with real user actions and also a separate admin side for management.

## Slide 3: Problem Statement

- Restaurant systems handle different types of customer activity
- These include accounts, orders, reservations, and feedback
- The data is related, but not always best suited for rigid table structures
- A NoSQL database can simplify storing flexible application data

Suggested speaking line:
The problem I wanted to solve was how to manage multiple types of restaurant data efficiently while keeping the system easy to extend.

## Slide 4: Why MongoDB / NoSQL

- document-based storage
- flexible schema
- good fit for nested order items
- easy integration with JavaScript full-stack development
- suitable for fast-changing application requirements

Suggested speaking line:
MongoDB was a good choice because order items fit naturally as embedded documents, and the project could evolve without heavy schema friction.

## Slide 5: Technologies Used

- React
- React Router
- Axios
- Bootstrap
- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- bcryptjs
- dotenv

Suggested speaking line:
The frontend was built with React, and the backend was built with Express and MongoDB, with JWT used for authentication.

## Slide 6: Main Features

- user signup and login
- food ordering
- reservation CRUD
- feedback CRUD
- profile update
- account deletion with confirmation
- separate admin dashboard
- admin user deletion for non-admin accounts

Suggested speaking line:
The application supports both customer-facing features and admin-facing features, which made it a stronger full-stack project.

## Slide 7: Database Design

Collections used:

- `users`
- `orders`
- `reservations`
- `feedback`
- `accountdeletions`

Important note:
- order items are stored as embedded documents inside each order

Suggested speaking line:
The database design uses separate collections for the major entities, while order items are stored inside the order document because they belong directly to that order.

## Slide 8: System Architecture

Architecture:

```text
User/Admin -> React Frontend -> Express Backend -> MongoDB
```

Mention:

- client-server communication
- route protection
- admin middleware
- validation before saving data

Suggested speaking line:
The frontend sends requests to the backend, the backend validates and authorizes them, and MongoDB stores the application data.

## Slide 9: CRUD Operations

- Orders:
  - create
  - read
  - update
  - delete
- Reservations:
  - create
  - read
  - update
  - delete
- Feedback:
  - create
  - read
  - update
  - delete
- Profile:
  - read
  - update
  - delete account

Suggested speaking line:
One of the main goals of the project was to implement full CRUD operations using MongoDB, and that is now supported across the main modules.

## Slide 10: Security and Validation

- JWT authentication
- bcrypt password hashing
- admin-only route protection
- `.env` configuration for secrets
- backend validation for:
  - email
  - password strength
  - feedback rating
  - order totals
  - reservation date/time rules
- environment variables for backend config and frontend API URL

Suggested speaking line:
I also improved security by moving sensitive values to environment variables and validating incoming data before saving it.

## Slide 11: Admin Portal

- admin-only access
- user monitoring
- order status updates
- reservation review
- feedback review
- deletion of normal user accounts

Suggested speaking line:
The admin portal is separated from the regular user flow and gives the admin a simple dashboard to manage the system.

## Slide 12: Testing

- backend validation tests were added
- test command:

```cmd
cd backend
npm test
```

- build verification:

```cmd
npm run build
```

Suggested speaking line:
I added automated backend validation tests and also verified the frontend with production builds during development.

## Slide 13: Challenges Faced

Examples:

- separating admin and user experiences
- handling CRUD consistently across all modules
- improving input validation
- redesigning pages for mobile responsiveness
- replacing browser alerts with custom in-app notifications
- fixing asset paths and small frontend bugs

Suggested speaking line:
Some of the main challenges were keeping the admin portal separate, making CRUD behavior consistent, and polishing the interface.

## Slide 14: Lessons Learned

- how to model data using MongoDB
- how to build REST routes with Express
- how to implement authentication and admin authorization
- how to connect frontend and backend in a full-stack app
- how validation improves data quality in a NoSQL application

Suggested speaking line:
This project helped me understand both the flexibility of NoSQL design and the importance of validation and authorization in full-stack apps.

## Slide 15: Conclusion

- the project successfully demonstrates a NoSQL-powered web application
- MongoDB was suitable for the restaurant use case
- the system supports real CRUD operations and admin control
- the final result combines frontend, backend, database, and documentation work

Suggested speaking line:
In conclusion, the project achieved the main objective of building a practical NoSQL-powered web application with real user and admin functionality.

## Suggested Demo Flow

During the presentation, demonstrate:

1. sign up or log in as a normal user
2. place an order
3. create a reservation
4. send feedback
5. update the user profile
6. log in as admin
7. open the admin dashboard
8. update an order status
9. delete a normal user account from admin
10. review reservations and feedback

## Final Presentation Tips

- keep the live demo short and focused
- show CRUD clearly
- mention MongoDB collections by name
- highlight admin protection and validation
- if time is limited, prioritize reservation CRUD and the admin dashboard
