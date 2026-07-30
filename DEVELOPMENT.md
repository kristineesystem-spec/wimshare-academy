# Wimshare Academy - Development Guide

Guide for developers working on the Wimshare Academy platform.

## Development Environment Setup

### Required Tools
- Node.js 16+ (https://nodejs.org)
- npm or yarn package manager
- Git
- VSCode or preferred editor

### Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd wimshare-academy

# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Start development server
npm run dev
```

The app will be running at http://localhost:3000

## Project Architecture

### Frontend Structure
- **pages/** - Next.js page components
- **components/** - Reusable React components
- **public/** - Static assets
- **styles/** - Global CSS and Tailwind

### Backend Structure
- **pages/api/** - API routes
  - `auth/` - Authentication endpoints
  - `courses/` - Course management
  - `users/` - User profile
  - `admin/` - Admin functionality
- **lib/** - Utility functions
  - `auth.js` - Authentication helpers
  - `email.js` - Email sending
  - `db/` - Database functions

### Database Structure
- **lib/db/init.js** - Database initialization
- **lib/db/queries.js** - Database queries

## Code Style & Standards

### Naming Conventions
- Components: PascalCase (UserProfile.jsx)
- Functions: camelCase (getUserProfile)
- Constants: UPPER_SNAKE_CASE (MAX_FILE_SIZE)
- Folders: lowercase (components, pages, lib)

### Component Structure
```jsx
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ComponentName() {
  const [state, setState] = useState();
  
  useEffect(() => {
    // Setup
  }, []);

  const handleAction = () => {
    // Handler
  };

  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

### API Route Structure
```js
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    // Implementation
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
```

## Development Workflow

### Feature Development
1. Create feature branch: `git checkout -b feature/feature-name`
2. Make changes and test locally
3. Commit with clear messages: `git commit -m "feat: add feature description"`
4. Push branch: `git push origin feature/feature-name`
5. Create Pull Request

### Commit Message Format
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

## Testing

### Manual Testing Checklist
- [ ] Test signup flow with valid/invalid inputs
- [ ] Test login with correct/incorrect credentials
- [ ] Test email verification
- [ ] Test course enrollment
- [ ] Test profile updates
- [ ] Test admin dashboard access
- [ ] Test responsive design on mobile/tablet
- [ ] Test form validation errors
- [ ] Test token expiration

### Browser Testing
- Chrome/Chromium
- Firefox
- Safari
- Edge
- Mobile Safari (iOS)
- Chrome Mobile (Android)

## Common Tasks

### Adding a New Page
1. Create file in `pages/` directory
2. Add navigation link
3. Implement page component
4. Add authentication if needed
5. Test routing

### Adding a New API Endpoint
1. Create route in `pages/api/`
2. Implement handler function
3. Add authentication check if needed
4. Test with API client
5. Document endpoint

### Updating Database Schema
1. Modify `lib/db/init.js`
2. Create migration if needed
3. Update queries in `lib/db/queries.js`
4. Test database operations

### Adding Authentication
1. Extract token from Authorization header
2. Verify token using `verifyToken()`
3. Retrieve user from database
4. Return user data or error

Example:
```js
import { verifyToken } from '../../../lib/auth';

function extractToken(authHeader) {
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  return parts.length === 2 && parts[0] === 'Bearer' ? parts[1] : null;
}

export default async function handler(req, res) {
  const token = extractToken(req.headers.authorization);
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }

  // Use decoded.userId
}
```

## Debugging

### Browser DevTools
- Open DevTools: F12 or Cmd+Option+I
- Network tab: Monitor API calls
- Console tab: Check for errors
- React DevTools: Inspect component state

### Server Logs
```bash
# Development server logs show in terminal
# Check for errors and warnings
```

### Database Debugging
```bash
# SQLite database viewer
sqlite3 data/academy.db

# View tables
.tables

# Query data
SELECT * FROM users;
```

## Performance Optimization

### Frontend
- Use React.memo for expensive components
- Lazy load images
- Code splitting with dynamic imports
- Minimize bundle size

### Backend
- Index database queries
- Cache frequently accessed data
- Optimize database queries
- Implement rate limiting

### Images
- Optimize image sizes
- Use next/image component
- Consider WebP format
- Lazy load images

## Security Best Practices

### Input Validation
- Validate all inputs on frontend and backend
- Sanitize user data
- Use type checking

### Authentication
- Hash passwords (bcryptjs)
- Use strong JWT secrets
- Implement token expiration
- Verify email addresses

### Database
- Use parameterized queries
- Never concatenate user input in SQL
- Implement proper access controls

### API
- Validate request data
- Implement rate limiting
- Use HTTPS (automatic on Vercel)
- Set CORS policies

## Dependencies

### Keep Dependencies Updated
```bash
# Check for outdated packages
npm outdated

# Update packages
npm update

# Update major versions (be careful)
npm install package@latest
```

### Adding New Dependencies
1. Check if already available
2. Evaluate package quality
3. Install: `npm install package-name`
4. Update documentation
5. Test thoroughly

## Useful Resources

### Documentation
- Next.js: https://nextjs.org/docs
- React: https://react.dev
- Tailwind CSS: https://tailwindcss.com/docs
- Node.js: https://nodejs.org/docs

### Tools
- VSCode Extensions: ES7+ React, Tailwind CSS IntelliSense
- API Testing: Postman, Insomnia
- Database: SQLite Browser, pgAdmin

### Learning
- Next.js Tutorial: https://nextjs.org/learn
- React Tutorial: https://react.dev/learn
- Web Development: https://developer.mozilla.org

## Getting Help

1. Check existing code and documentation
2. Search GitHub issues
3. Ask in development discussion
4. Consult with team lead

## Creator

Created by Kristine Mae Vencio © 2026
