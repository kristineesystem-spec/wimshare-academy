# Wimshare Academy - Quick Start Guide

Get up and running with Wimshare Academy in 5 minutes.

## Prerequisites

- Node.js 16+ installed
- Git installed
- Code editor (VSCode recommended)

## Installation

### 1. Navigate to Project Directory
```bash
cd wimshare-academy
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables
```bash
# Copy the example file
cp .env.local.example .env.local

# For local development, you can use these defaults:
# EMAIL_HOST=smtp.mailtrap.io (sign up at mailtrap.io for free email testing)
# EMAIL_PORT=465
# EMAIL_USER=your_test_email_user
# EMAIL_PASS=your_test_email_password
# EMAIL_FROM=noreply@wimshare.academy
# JWT_SECRET=super-secret-key-change-this
# NEXT_PUBLIC_ADMIN_PASSWORD=admin123
```

### 4. Start Development Server
```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

## Using the Application

### Default Admin Password
```
admin123
```

### Test Credentials

#### Signup Flow
1. Go to http://localhost:3000/signup
2. Enter test email (e.g., test@example.com)
3. Fill in name and country
4. Set password (minimum 8 characters)
5. Check terminal for verification code (will be printed in development mode)
6. Enter code to verify email

#### Login
1. Go to http://localhost:3000/login
2. Enter email and password
3. Check terminal for verification code
4. Enter code to verify login

#### Admin Dashboard
1. Go to http://localhost:3000/admin
2. Enter password: `admin123`
3. View user statistics and data

## Key Features to Try

### Dashboard
- View enrolled courses
- Browse and enroll in new courses
- See personalized greeting

### Profile
- Edit nickname
- Change password
- View account information
- Set theme preferences

### Admin Dashboard
- View total and weekly signups
- See all users with details
- Export user data as CSV

## Seeding Sample Data

### Add Sample Courses
```bash
# Create a node script to add courses
node scripts/seed-courses.js
```

This adds 5 sample courses:
- Introduction to Web Development
- React Fundamentals
- Digital Marketing Essentials
- Data Science with Python
- UI/UX Design Principles

## File Structure

```
wimshare-academy/
├── pages/              # Page components
│   ├── api/           # API routes
│   ├── index.jsx      # Home (redirects to login/dashboard)
│   ├── signup.jsx     # Signup page
│   ├── login.jsx      # Login page
│   ├── dashboard.jsx  # Main dashboard
│   ├── profile.jsx    # User profile
│   └── admin.jsx      # Admin dashboard
├── lib/               # Utility functions
│   ├── auth.js        # Auth helpers
│   ├── email.js       # Email sending
│   └── db/           # Database functions
├── public/            # Static files
├── tailwind.config.js # Tailwind CSS config
├── next.config.js     # Next.js config
└── package.json       # Dependencies
```

## Common Issues & Solutions

### "Cannot find module" Error
```bash
# Reinstall dependencies
npm install
```

### Email Not Sending in Development
- Check that `.env.local` has email credentials
- Use Mailtrap (https://mailtrap.io) for free testing
- Verification codes are printed in terminal during development

### Database Issues
```bash
# Delete old database to start fresh
rm -rf data/

# Restart dev server
npm run dev
```

### Port 3000 Already in Use
```bash
# Kill process on port 3000 or use different port
npm run dev -- -p 3001
```

## Next Steps

1. **Customize Colors**
   - Edit `tailwind.config.js` to change pink palette
   - Update brand name in components

2. **Add Your Content**
   - Add real courses in database
   - Upload course materials
   - Set up email service

3. **Deploy**
   - Follow `DEPLOYMENT.md` guide
   - Deploy to Vercel for free hosting

4. **Development**
   - Refer to `DEVELOPMENT.md` for detailed guide
   - Install recommended VSCode extensions
   - Set up linting and formatting

## API Examples

### Signup
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "fullName": "John Doe",
    "country": "USA",
    "password": "securepass123"
  }'
```

### Get User Profile
```bash
curl http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get All Courses
```bash
curl http://localhost:3000/api/courses
```

### Get Admin Stats
```bash
curl http://localhost:3000/api/admin/stats
```

## Tips for Success

✓ Start with the dashboard to understand the flow
✓ Create a test account to explore features
✓ Check admin dashboard to see user data
✓ Read the README.md for comprehensive documentation
✓ Follow DEVELOPMENT.md when adding features
✓ Reference DEPLOYMENT.md when going live

## Getting Help

- Check README.md for complete documentation
- Review DEVELOPMENT.md for development guidelines
- Examine existing code for examples
- Check Next.js and React documentation

## Performance Notes

First load may take a moment as the database is initialized. Subsequent loads will be faster.

## Important Files to Know

- `package.json` - Dependencies and scripts
- `.env.local` - Environment variables (create from `.env.local.example`)
- `tailwind.config.js` - Design system configuration
- `lib/db/init.js` - Database schema
- `pages/api/` - Backend API routes

## Ready to Start?

```bash
npm run dev
```

Visit **http://localhost:3000** and create your first account!

---

Created by Kristine Mae Vencio © 2026
