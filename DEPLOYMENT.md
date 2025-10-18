# 🚀 TotallyRevision Deployment Guide

## Prerequisites Checklist

Before starting, ensure you have:
- [ ] Node.js 18+ installed
- [ ] Git installed and configured
- [ ] GitHub account
- [ ] Supabase account
- [ ] Vercel account (free tier works)
- [ ] Domain name (totallyrevision.com) - optional but recommended

## Step 1: Supabase Setup

### 1.1 Create Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `totallyrevision`
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: Choose closest to your users
5. Click "Create new project"
6. Wait for the project to be ready (2-3 minutes)

### 1.2 Get Supabase Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://xyz.supabase.co`)
   - **anon public** key (starts with `eyJ...`)
   - **service_role** key (starts with `eyJ...`)

### 1.3 Configure Authentication

1. Go to **Authentication** → **Settings**
2. Configure **Site URL**: `https://totallyrevision.com` (or your domain)
3. Add **Redirect URLs**:
   - `https://totallyrevision.com/auth/callback`
   - `http://localhost:3000/auth/callback` (for development)
4. Enable **Email** provider
5. Optionally enable **Google** and **GitHub** providers:
   - For Google: Get OAuth credentials from [Google Cloud Console](https://console.cloud.google.com/)
   - For GitHub: Get OAuth credentials from [GitHub Settings](https://github.com/settings/developers)

## Step 2: Local Development Setup

### 2.1 Clone and Setup Project

```bash
# Clone the repository
git clone https://github.com/yourusername/totallyrevision.git
cd totallyrevision

# Run the setup script
./setup.sh
```

### 2.2 Configure Environment Variables

Create `.env.local` file with your Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000

# Game Configuration
MAX_PLAYERS_PER_ROOM=8
GAME_TIMEOUT_MINUTES=30
```

### 2.3 Run Database Migrations

```bash
# Link to your Supabase project
supabase link --project-ref your-project-id

# Push database schema
supabase db push

# Seed the database
npm run db:seed
```

### 2.4 Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see your application!

## Step 3: Vercel Deployment

### 3.1 Connect GitHub Repository

1. Go to [https://vercel.com](https://vercel.com)
2. Sign up/login with GitHub
3. Click "New Project"
4. Import your `totallyrevision` repository
5. Configure project settings:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### 3.2 Configure Environment Variables

In Vercel dashboard, go to **Settings** → **Environment Variables** and add:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=https://totallyrevision.com
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000
MAX_PLAYERS_PER_ROOM=8
GAME_TIMEOUT_MINUTES=30
```

### 3.3 Deploy

1. Click "Deploy" in Vercel dashboard
2. Wait for deployment to complete (2-3 minutes)
3. Your app will be available at `https://your-project-name.vercel.app`

## Step 4: Custom Domain Setup

### 4.1 Configure Domain in Vercel

1. In Vercel dashboard, go to **Settings** → **Domains**
2. Add your domain: `totallyrevision.com`
3. Add `www.totallyrevision.com` as well
4. Copy the DNS records provided by Vercel

### 4.2 Configure DNS Records

In your domain registrar (GoDaddy, Namecheap, etc.):

1. **A Record**: `@` → `76.76.19.61` (Vercel IP)
2. **CNAME Record**: `www` → `cname.vercel-dns.com`

### 4.3 Update Supabase Settings

1. Go to Supabase dashboard → **Authentication** → **Settings**
2. Update **Site URL** to: `https://totallyrevision.com`
3. Add **Redirect URLs**:
   - `https://totallyrevision.com/auth/callback`
   - `https://www.totallyrevision.com/auth/callback`

## Step 5: Production Testing

### 5.1 Test Core Functionality

- [ ] User registration and login
- [ ] Game creation and joining
- [ ] All three games work correctly
- [ ] Real-time chat and presence
- [ ] Leaderboards and achievements
- [ ] Admin panel access

### 5.2 Performance Testing

- [ ] Page load times < 3 seconds
- [ ] Lighthouse score > 90
- [ ] Mobile responsiveness
- [ ] Cross-browser compatibility

### 5.3 Security Testing

- [ ] HTTPS is working
- [ ] Rate limiting is active
- [ ] Input validation works
- [ ] Authentication is secure

## Step 6: Monitoring and Maintenance

### 6.1 Set Up Monitoring

1. **Vercel Analytics**: Enable in Vercel dashboard
2. **Error Tracking**: Set up Sentry (optional)
3. **Uptime Monitoring**: Use UptimeRobot or similar
4. **Performance Monitoring**: Use Vercel Speed Insights

### 6.2 Regular Maintenance Tasks

**Daily:**
- Check error logs
- Monitor user activity
- Review reported content

**Weekly:**
- Update dependencies
- Review performance metrics
- Check security alerts

**Monthly:**
- Security audit
- Performance optimization
- Feature planning

## Troubleshooting

### Common Issues

**Database Connection Errors:**
- Check Supabase credentials in environment variables
- Verify Supabase project is active
- Check RLS policies are correctly configured

**Authentication Issues:**
- Verify redirect URLs in Supabase settings
- Check Supabase project is active
- Ensure site URL matches your domain

**Deployment Failures:**
- Check build logs in Vercel dashboard
- Verify all environment variables are set
- Ensure TypeScript compilation passes

**Real-time Features Not Working:**
- Check Supabase realtime is enabled
- Verify WebSocket connections are allowed
- Check browser console for errors

### Getting Help

- **Documentation**: Check README.md and OPERATIONS.md
- **Issues**: Create GitHub issue with error details
- **Community**: Join our Discord server (if available)
- **Support**: Email support@totallyrevision.com

## Launch Checklist

### Pre-Launch
- [ ] All tests pass
- [ ] Performance is optimized
- [ ] Security measures are in place
- [ ] Content is ready
- [ ] Legal pages are published
- [ ] Monitoring is set up

### Launch Day
- [ ] Final deployment to production
- [ ] DNS is pointing to production
- [ ] SSL certificate is active
- [ ] All features are tested
- [ ] Team is ready for support

### Post-Launch
- [ ] Monitor system health
- [ ] Respond to user feedback
- [ ] Track key metrics
- [ ] Plan next features

---

**Congratulations!** 🎉 Your TotallyRevision platform is now live and ready for students to enjoy!
