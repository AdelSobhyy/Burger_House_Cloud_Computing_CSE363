# Project Proposal

## Project Title

Burger House NoSQL Web Application

## Project Overview

This project is a full-stack restaurant web application designed for an online burger restaurant called Burger House. The system allows users to create accounts, log in, browse the menu, place food orders, reserve tables, send feedback, and manage their account information. In addition, the project includes a separate admin portal for monitoring users, reviewing customer activity, managing orders, and overseeing reservations and feedback.

The application uses MongoDB as the main NoSQL database, with React for the frontend and Node.js with Express for the backend.

## Problem Statement

Modern restaurant systems need flexible and scalable data storage to handle different types of customer activity such as user accounts, menu orders, reservations, and feedback. Traditional relational databases can handle this, but a document-based NoSQL database can simplify the design by storing related data in flexible structures and reducing schema rigidity during development.

This project solves that problem by building a restaurant web application powered by MongoDB, where multiple kinds of user activity are managed efficiently in a document-oriented system.

## Target Audience

The target users of this system are:

- restaurant customers who want to:
  - create an account
  - order food online
  - reserve tables
  - leave feedback
  - manage their profile
- restaurant administrators who want to:
  - monitor customer accounts
  - review and manage orders
  - manage reservations
  - review customer feedback

## Objectives

The main objectives of this project are:

- design and implement a web application using a NoSQL database
- demonstrate CRUD operations using MongoDB
- build a secure login and profile management system
- create a separate admin portal with restricted access
- model restaurant-related data in a document-based database
- apply backend validation and basic security improvements
- support a responsive modern interface with clear in-app action notifications
- provide a practical example of frontend and backend integration using a NoSQL system

## Why MongoDB / NoSQL Was Chosen

MongoDB was selected for this project for the following reasons:

- it stores data as flexible JSON-like documents
- it works well with JavaScript-based full-stack applications
- it is suitable for nested data such as order items
- it supports quick development when the application structure may change during implementation
- it simplifies modeling separate collections such as users, orders, reservations, and feedback

In this project, MongoDB allows the application to store user-related actions in a way that is easy to extend and maintain.

## Main Features

### Customer Features

- User registration and login
- Menu browsing
- Food ordering
- Reservation booking
- Feedback submission
- Profile update
- Account deletion with confirmation

### Admin Features

- Admin-only login access to the admin portal
- User monitoring
- User deletion for non-admin accounts
- Order tracking and status updates
- Reservation viewing and deletion
- Feedback viewing and deletion

## Expected Outcome

By the end of the project, the system should provide a complete NoSQL-powered restaurant web application with:

- a working user interface
- backend API routes
- MongoDB integration
- CRUD functionality across the main entities
- authentication and authorization
- an admin dashboard for system management

## Tools and Technologies

- Frontend: React, React Router, Bootstrap, Axios
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Authentication: JWT, bcryptjs
- Configuration: dotenv

## Conclusion

This project is a practical application of NoSQL concepts in modern web development. It demonstrates how MongoDB can be used as the core data storage system in a real-world scenario involving multiple related features such as orders, reservations, feedback, user accounts, and administrative management.
