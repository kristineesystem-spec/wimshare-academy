# Wimshare Academy - Deployment Guide

This guide covers deploying Wimshare Academy to Vercel and other platforms.

## Vercel Deployment (Recommended)

### Prerequisites
- Vercel account (free at https://vercel.com)
- Git repository (GitHub, GitLab, or Bitbucket)

### Steps

1. **Push to Git Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Wimshare Academy"
   git push origin main
   ```

2. **Import Project to Vercel**
   - Go to https://vercel.com/new
   - Select your Git provider
   - Import the repository
   - Click "Deploy"

3. **Configure Environment Variables**
   - In Vercel project settings, add these environment variables:
   ```
   JWT_SECRET=your-secret-key
   EMAIL_HOST=smtp.mailtrap.io
   EMAIL_PORT=465
   EMAIL_USER=your-email-user
   EMAIL_PASS=your-email-password
   EMAIL_FROM=noreply@wimshare.academy
   NEXT_PUBLIC_ADMIN_PASSWORD=your-secure-password
   ```

4. **Database Setup**
   - SQLite works locally and on Vercel
   - For production, consider upgrading to PostgreSQL
   - Connection string goes in environment variables

### PostgreSQL Upgrade (Production)

For large-scale deployments, upgrade from SQLite to PostgreSQL:

1. **Set up PostgreSQL**
   - Use services like Railway, Heroku, or AWS RDS
   - Get your connection string

2. **Update Database Configuration**
   - Modify `lib/db/init.js` to use PostgreSQL client
   - Update connection string in environment

3. **Deploy**
   - Vercel will automatically detect changes
   - Redeploy with updated configuration

## Database Backup

### SQLite Backup
```bash
# Download the database from your server
scp user@server:/app/data/academy.db ./backups/
```

### PostgreSQL Backup
```bash
# Backup PostgreSQL
pg_dump $DATABASE_URL > backup.sql

# Restore from backup
psql $DATABASE_URL < backup.sql
```

## Email Service Setup

### Using Mailgun
1. Sign up at https://mailgun.com
2. Add domain and verify
3. Get SMTP credentials
4. Update environment variables

### Using SendGrid
1. Sign up at https://sendgrid.com
2. Create API key
3. Configure SMTP settings
4. Update environment variables

### Using Mailtrap (Testing)
1. Sign up at https://mailtrap.io
2. Create project and inbox
3. Get SMTP credentials
4. Update environment variables for testing

## SSL Certificate

Vercel automatically provides SSL certificates. For custom domains:
- Add domain in Vercel settings
- DNS configuration instructions provided
- Certificate automatically generated

## Monitoring & Analytics

### Vercel Analytics
- Built-in performance monitoring
- Real user monitoring (RUM)
- Request logging

### Custom Monitoring
- Integrate with third-party services
- Monitor uptime
- Track error rates

## Scaling

### Initial Setup
- Vercel serverless functions
- SQLite database
- Good for up to 1,000 users

### Scale to 10,000+ Users
1. Migrate to PostgreSQL
2. Enable Redis caching
3. Set up CDN for static assets
4. Implement rate limiting

### Enterprise Scale
1. Dedicated database instances
2. Load balancing
3. Message queues for background jobs
4. Separate API and frontend services

## Security Checklist

- [ ] Change all default passwords
- [ ] Set strong JWT secret
- [ ] Enable HTTPS
- [ ] Configure CORS
- [ ] Set up Web Application Firewall (WAF)
- [ ] Enable rate limiting
- [ ] Regular security audits
- [ ] Keep dependencies updated
- [ ] Monitor error logs
- [ ] Backup data regularly

## Troubleshooting

### Email Not Sending
- Check SMTP credentials
- Verify email service configuration
- Check spam folder
- Test with Mailtrap first

### Database Connection Error
- Verify connection string
- Check firewall rules
- Ensure database is running
- Test with terminal/cli

### High Response Time
- Check database query performance
- Enable caching
- Optimize images
- Consider upgrading server resources

### Users Getting 502/503 Errors
- Check Vercel deployment status
- Review error logs
- Check database connection
- Restart deployment if needed

## Cost Optimization

### Vercel
- Free tier includes 100 GB/month bandwidth
- Pay-as-you-go for additional usage
- Suggested budget: $20-50/month for small platform

### Database
- PostgreSQL: $7-50/month depending on size
- SQLite: Free (single file database)

### Email
- Mailgun: First 1,000 emails free, then $0.50 per 1,000
- SendGrid: 40,000 emails free first month, then 100 free daily

### Total Monthly Cost
- Starter: $0-10
- Growth: $20-50
- Enterprise: Custom pricing

## Support

For deployment issues, refer to:
- Vercel Documentation: https://vercel.com/docs
- Next.js Documentation: https://nextjs.org/docs
- Database Provider Documentation

## Creator

Created by Kristine Mae Vencio © 2026
