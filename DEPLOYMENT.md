# MedCare AI - Deployment Guide

This guide provides step-by-step instructions for deploying MedCare AI Chatbot to Vercel and Netlify.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Vercel Deployment](#vercel-deployment)
- [Netlify Deployment](#netlify-deployment)
- [Environment Variables](#environment-variables)
- [Post-Deployment](#post-deployment)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying, ensure you have:

1. **Node.js** (v16 or higher) installed locally
2. **Git** and the project pushed to GitHub, GitLab, or Bitbucket
3. A **Vercel** or **Netlify** account (free tier available)
4. Your project repository URL ready

### Local Verification

Before deploying, verify the build works locally:

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Preview the build
npm run preview
```

The `dist/` folder should be created with no build errors.

## Vercel Deployment

### Option 1: Via Vercel CLI (Recommended)

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```

4. **Follow the prompts:**
   - Link to an existing project or create a new one
   - Confirm the project name
   - Confirm the framework (Vite)
   - Confirm the build command: `npm run build`
   - Confirm the output directory: `dist`

### Option 2: Via Vercel Web Dashboard

1. **Go to [https://vercel.com/dashboard](https://vercel.com/dashboard)**

2. **Click "Add New..." → "Project"**

3. **Import your GitHub/GitLab/Bitbucket repository**

4. **Configure project settings:**
   - **Project Name:** medicalchatbot (or your choice)
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

5. **Environment Variables:** Add from `.env.example`
   - `VITE_APP_VERSION` = `1.0.0`
   - `VITE_ENABLE_ANALYTICS` = `true`
   - `VITE_ENABLE_DARK_MODE` = `true`

6. **Click "Deploy"** → Wait 2-3 minutes

### Vercel Deployment Result

- **URL:** `https://your-project.vercel.app`
- **Auto-deployments:** Pushes to main branch automatically deploy
- **Preview URLs:** Pull requests get preview URLs
- **SSL:** Automatic HTTPS certificate

## Netlify Deployment

### Option 1: Via Netlify CLI (Recommended)

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify:**
   ```bash
   netlify login
   ```

3. **Deploy:**
   ```bash
   netlify deploy --prod
   ```

4. **For first deployment:**
   - Link to a new Netlify site or existing one
   - Confirm build command: `npm run build`
   - Confirm publish directory: `dist`

### Option 2: Via Netlify Web Dashboard

1. **Go to [https://app.netlify.com](https://app.netlify.com)**

2. **Click "Add new site" → "Import an existing project"**

3. **Choose Git provider** (GitHub, GitLab, Bitbucket)

4. **Select your repository**

5. **Configure build settings:**
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`

6. **Set environment variables:**
   - Click "Site settings" → "Build & deploy" → "Environment"
   - Add variables:
     - `VITE_APP_VERSION` = `1.0.0`
     - `VITE_ENABLE_ANALYTICS` = `true`
     - `VITE_ENABLE_DARK_MODE` = `true`

7. **Click "Deploy site"** → Wait 2-3 minutes

### Netlify Deployment Result

- **URL:** `https://your-site-name.netlify.app`
- **Auto-deployments:** Pushes to deploy branch (default: main)
- **Preview URLs:** Branch previews available
- **SSL:** Automatic HTTPS certificate

## Environment Variables

### Available Variables

```env
# App Configuration
VITE_APP_VERSION=1.0.0
VITE_APP_NAME=MedCare AI

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DARK_MODE=true
VITE_ENABLE_ERROR_REPORTING=true

# API Configuration
VITE_API_URL=http://localhost:3000/api
VITE_API_TIMEOUT=30000

# Medical Database
VITE_ENABLE_AI_FALLBACK=true
VITE_MAX_SYMPTOMS_RETURNED=5

# Security
VITE_SESSION_TIMEOUT=3600000

# Analytics
VITE_ANALYTICS_ENABLED=true
VITE_DEBUG_MODE=false
```

### How to Use Environment Variables

1. **Local Development:**
   - Create `.env.local` file in project root
   - Add variables from `.env.example`
   - Restart dev server: `npm run dev`

2. **In Code:**
   ```javascript
   const apiUrl = import.meta.env.VITE_API_URL;
   const debugMode = import.meta.env.VITE_DEBUG_MODE;
   ```

3. **Deployment Platforms:**
   - **Vercel:** Set in Project Settings → Environment Variables
   - **Netlify:** Set in Site settings → Build & deploy → Environment

## Post-Deployment

### Verification Checklist

After deployment, verify:

- [ ] Application loads without console errors
- [ ] Authentication works (login/signup)
- [ ] Chat functionality works
- [ ] Dark mode toggle functions
- [ ] Analytics Dashboard is accessible
- [ ] Chat history persists
- [ ] Profile page loads
- [ ] Responsive design works on mobile/tablet
- [ ] No broken images or 404s

### Custom Domain

#### Vercel

1. Go to Project Settings → Domains
2. Click "Add" next to Production Domains
3. Enter your domain (e.g., `medcare.com`)
4. Update DNS records:
   - Name: `@` (or your subdomain)
   - Type: `CNAME`
   - Value: `cname.vercel.com`
5. Wait 24-48 hours for DNS propagation

#### Netlify

1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Enter your domain
4. Update DNS records:
   - Name: `@` (or your subdomain)
   - Type: `CNAME`
   - Value: `your-site-name.netlify.app`
5. Wait 24-48 hours for DNS propagation

### SSL Certificate

Both Vercel and Netlify provide free SSL certificates automatically.

## Monitoring & Analytics

### Vercel Analytics

1. Go to Project Settings → Analytics
2. View:
   - Page load performance
   - Web vitals
   - Performance score

### Netlify Analytics

1. Go to Site settings → Analytics
2. Track:
   - Site analytics
   - Deployment history
   - Audit logs

## Troubleshooting

### Build Failures

**Error: `Cannot find module 'react'`**
- Solution: Run `npm install` before deploying

**Error: `Missing environment variable`**
- Solution: Add variables to platform settings or `.env.local`

### Deployment Issues

**Site shows "404" or blank page**
- Solution: Verify `netlify.toml` or `vercel.json` has correct redirect rules
- The SPA route: `from = "/*"` should route to `/index.html`

**Dark mode not persisting**
- Solution: Ensure localStorage is enabled in browser
- Check browser console for errors

**Analytics not showing data**
- Solution: Verify `VITE_ENABLE_ANALYTICS=true` is set
- Open DevTools and check LocalStorage

### Performance Issues

1. **Slow build time:**
   - Optimize npm dependencies
   - Use production builds: `npm run build`

2. **Large bundle size:**
   - Check bundle analysis: `npm run build`
   - Remove unused dependencies

3. **Slow page loads:**
   - Enable Vercel/Netlify caching
   - Optimize images
   - Use lazy loading for components

## Rollback & Redeployment

### Vercel

1. Go to Deployments
2. Find the previous stable version
3. Click the three dots → Promote to Production

### Netlify

1. Go to Deploys
2. Find the previous stable version
3. Click "Restore this deploy"

## CI/CD Pipeline

Both Vercel and Netlify automatically:

- Run builds on every push to main branch
- Create preview URLs for pull requests
- Deploy to production on merge
- Provide deployment history

You can further enhance with:
- GitHub Actions for testing before deploy
- Pre-deployment checks
- Automated performance monitoring

## Support & Resources

- **Vercel Documentation:** https://vercel.com/docs
- **Netlify Documentation:** https://docs.netlify.com
- **Vite Documentation:** https://vitejs.dev
- **React Documentation:** https://react.dev

## Next Steps

After successful deployment:

1. Set up custom domain
2. Configure analytics monitoring
3. Set up error tracking (e.g., Sentry)
4. Create CI/CD pipeline for automated testing
5. Plan future backend integration
6. Monitor performance metrics

---

**Deployment Status Tracking:**

- First deployment date: _______________
- Deployed URL: _______________
- Platform (Vercel/Netlify): _______________
- Custom domain: _______________
- Last updated: _______________
