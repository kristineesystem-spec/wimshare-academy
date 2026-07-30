# Wimshare Academy - Learning Platform

A modern, production-ready learning platform built with Next.js, React, and Tailwind CSS.

## Features

- **User Authentication**
  - Email-based signup with verification codes
  - Secure login with JWT tokens
  - Password management and recovery

- **Dashboard**
  - Personalized learning dashboard
  - Enrolled courses with progress tracking
  - Browse and enroll in available courses
  - Motivational greetings and daily engagement

- **User Profile**
  - Edit display nickname and preferences
  - Change password securely
  - View account information
  - Theme preferences (light/dark mode)

- **Admin Dashboard**
  - View total and weekly signups
  - User management and analytics
  - Track user referral sources
  - Export user data as CSV

- **Design**
  - Beautiful pink color palette
  - Responsive mobile-first design
  - Smooth animations and transitions
  - Professional UI with Poppins font

## Tech Stack

- **Frontend**: React 18, Next.js 14
- **Styling**: Tailwind CSS 3
- **Backend**: Node.js, Express
- **Database**: SQLite (development), PostgreSQL (production-ready)
- **Authentication**: Email verification + JWT tokens
- **Email**: Nodemailer integration

## Getting Started

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd wimshare-academy

# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Configure your environment variables
# Edit .env.local with your email service credentials
```

### Configuration

1. **Email Service Setup**
   - Sign up for a transactional email service (Mailgun, SendGrid, Mailtrap, etc.)
   - Add your credentials to `.env.local`

2. **Admin Password**
   - Set a secure admin password in `.env.local`
   - Change from default before production

3. **JWT Secret**
   - Generate a strong random string for `JWT_SECRET`
   - Never commit this to version control

### Running the Application

```bash
# Development
npm run dev

# The app will be available at http://localhost:3000
```

### Production Deployment

```bash
# Build the application
npm run build

# Start production server
npm start
```

## Project Structure

```
wimshare-academy/
├── pages/
│   ├── api/
│   │   ├── auth/           # Authentication endpoints
│   │   ├── courses/        # Course management
│   │   ├── users/          # User profile endpoints
│   │   └── admin/          # Admin endpoints
│   ├── signup.jsx          # Signup page
│   ├── login.jsx           # Login page
│   ├── dashboard.jsx       # Main dashboard
│   ├── profile.jsx         # User profile
│   ├── admin.jsx           # Admin dashboard
│   ├── _app.jsx            # App wrapper
│   ├── _document.jsx       # HTML document
│   └── index.jsx           # Home redirect
├── lib/
│   ├── auth.js             # Authentication utilities
│   ├── email.js            # Email sending
│   ├── db/
│   │   ├── init.js         # Database initialization
│   │   └── queries.js      # Database queries
├── public/                 # Static assets
├── components/             # Reusable components
├── tailwind.config.js      # Tailwind configuration
├── next.config.js          # Next.js configuration
├── tsconfig.json           # TypeScript config
└── package.json            # Dependencies
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-login` - Login verification

### User Profile
- `GET /api/users/profile` - Get user profile (requires auth)
- `PUT /api/users/profile` - Update user profile (requires auth)
- `POST /api/users/change-password` - Change password (requires auth)

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/enrolled` - Get user's enrolled courses (requires auth)
- `POST /api/courses/enroll` - Enroll in a course (requires auth)

### Admin
- `GET /api/admin/stats` - Get platform statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/new-users-week` - Get new users this week
- `GET /api/admin/export-users` - Export users as CSV

## Database Schema

The application uses SQLite with the following tables:
- `users` - User accounts and profiles
- `courses` - Available courses
- `enrollments` - User course enrollments
- `modules` - Course modules
- `lessons` - Course lessons
- `lesson_progress` - Lesson completion tracking
- `discussions` - Lesson discussions
- `mock_assignments` - Course assignments
- `assignment_submissions` - Assignment submissions

## Color Palette

- Primary: `#E88BA3` (Pink)
- Secondary: `#F5A5B8` (Light Pink)
- Accent: `#FFD4A3` (Peach)
- Support: `#C9E4DE` (Mint)
- Background: `#FDF7F5` (Off-white)
- Dark: `#2D2D2D` (Charcoal)

## Security Considerations

- Passwords are hashed using bcryptjs
- JWT tokens with 24-hour expiration
- Email verification required for all accounts
- Admin dashboard password protected
- CORS and security headers configured
- Environment variables for sensitive data

## Future Enhancements

- [ ] Video player integration
- [ ] Real-time discussions and comments
- [ ] Peer-to-peer feedback system
- [ ] Certificate generation
- [ ] Payment processing
- [ ] Advanced analytics
- [ ] Mobile app (React Native)
- [ ] Live instructor sessions
- [ ] AI-powered learning paths

## Support

Created by Kristine Mae Vencio © 2026

## License

All rights reserved. Wimshare Academy Platform.
