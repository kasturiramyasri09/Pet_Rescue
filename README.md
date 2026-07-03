# Pet Rescue - Frontend Application

A beautiful, responsive React application for pet rescue and adoption built with React, Tailwind CSS, and React Router.

## Features

- 🏠 **Landing Page** - Beautiful hero section with rescue process steps
- 📖 **About Page** - Information about the mission and adoption process
- 📞 **Contact Page** - Contact form and details
- 🔐 **Login System** - Simple authentication UI
- 🐾 **Browse Pets** - View available pets for adoption (protected route)
- 📢 **Report Rescue** - Submit rescue reports (protected route)
- 🎨 **Modern UI** - Clean, responsive design with Tailwind CSS
- 🔒 **Protected Routes** - Authentication-based route protection

## Technology Stack

- React 18.2.0
- React Router DOM 6.8.0
- Tailwind CSS
- Create React App

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── components/
│   └── Navbar.jsx          # Navigation bar with profile dropdown
├── pages/
│   ├── Home.jsx            # Landing page with hero section
│   ├── About.jsx           # About page
│   ├── Contact.jsx         # Contact page with form
│   ├── Login.jsx           # Login page
│   ├── BrowsePets.jsx      # Browse pets page (protected)
│   └── ReportRescue.jsx    # Report rescue page (protected)
├── App.jsx                 # Main app component with routing
└── index.js                # Entry point
```

## Routes

- `/` - Landing page (public)
- `/about` - About page (public)
- `/contact` - Contact page (public)
- `/login` - Login page (public, redirects if logged in)
- `/browse` - Browse pets (protected, requires login)
- `/report` - Report rescue (protected, requires login)

## Authentication

The app uses simple state management for authentication:
- Default state: `isLoggedIn = false`
- After login: `isLoggedIn = true`
- Login accepts any email/phone and password (mock authentication)
- Protected routes redirect to `/login` if not authenticated

## Features in Detail

### Navbar
- Fixed at the top with shadow
- Shows: Home, About, Contact links
- Login button when not logged in
- Profile icon with dropdown when logged in
- Dropdown includes: Browse Pets, Report Rescue, Logout

### Landing Page
- Full-width hero section with pet image background
- Dark overlay for text readability
- Main headline: "Adopt happiness. Adopt a friend."
- CTA button: "Browse Pets"
- Rescue process steps section (Rescue, Treat, Foster, Adopt)

### Browse Pets
- Card layout showing pet information
- Mock data with 6 sample pets
- Pet image, name, breed, age, description
- Adopt button for each pet

### Report Rescue
- Form to submit rescue requests
- Fields: Pet type, Location, Description
- Optional image upload
- Form validation

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Notes

- This is a frontend-only application with mock data
- No backend integration required
- Authentication is simulated (any credentials work)
- All forms show success messages but don't actually submit data
