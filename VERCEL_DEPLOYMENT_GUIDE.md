# Vercel Deployment Guide - ShopSphere

This guide will help you deploy your ShopSphere application to Vercel.

## Prerequisites

- A Vercel account (create at https://vercel.com)
- Git repository (GitHub, GitLab, or Bitbucket)
- Environment variables ready (see below)

## What's Been Updated for Vercel

1. **Server Configuration**
   - `server.js` now conditionally listens only in development
   - Created `server/vercel.json` for serverless routing
   - Server is properly exported as a module for serverless handlers

2. **Socket.io Fallback**
   - Updated `useSocket.js` to gracefully handle serverless limitations
   - Automatically falls back to polling when WebSocket fails
   - Uses both WebSocket and polling transports for maximum compatibility

3. **Environment Files**
   - Updated `.env.example` files for production URLs

## Deployment Steps

### Step 1: Deploy Server First

1. Push your code to GitHub (or GitLab/Bitbucket)
2. Go to https://vercel.com and sign in
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. **IMPORTANT**: 
   - Set "Root Directory" to `server/`
   - Set "Framework Preset" to "Other" (not Next.js)
   - Click "Configure" in Environment Variables

### Step 2: Configure Server Environment Variables

In Vercel dashboard, add these environment variables:

```
NODE_ENV=production
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/shopsphere
JWT_SECRET=your_production_secret_key_here
JWT_EXPIRE=7d
CLIENT_URL=https://your-client-domain.vercel.app

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=rzp_live_xxxxx (use LIVE key for production)
RAZORPAY_KEY_SECRET=your_razorpay_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=https://your-server-domain.vercel.app/api/auth/google/callback
```

**Note**: Get `your-server-domain` from your Vercel deployment URL after deployment completes.

### Step 3: Deploy Client

1. Go back to Vercel dashboard
2. Click "Add New" → "Project"
3. Import the same repository
4. **IMPORTANT**: 
   - Set "Root Directory" to `client/`
   - Click "Configure" in Environment Variables

### Step 4: Configure Client Environment Variables

Add these environment variables:

```
VITE_API_URL=https://your-server-domain.vercel.app/api
VITE_SOCKET_URL=https://your-server-domain.vercel.app
VITE_RAZORPAY_KEY=rzp_live_xxxxx (use LIVE key for production)
```

Replace `your-server-domain` with your actual Vercel server URL (e.g., `shopsphere-api.vercel.app`)

### Step 5: Update OAuth Callbacks

After deployments, update these in respective dashboards:

- **Google OAuth**: Set callback URL to `https://your-server-domain.vercel.app/api/auth/google/callback`
- **Razorpay**: Update webhook URLs if configured
- **Email/SMTP**: Ensure credentials are correct for production

## Important Notes

### Socket.io in Production

- Vercel serverless doesn't support persistent WebSocket connections out of the box
- Your app now gracefully falls back to polling every 5 seconds if WebSocket fails
- Real-time features will work via polling in production
- For better real-time performance, consider using a managed Socket.io service like Socket.io Cloud or upgrade to Vercel Pro for WebSocket support

### CORS Configuration

- Client must be HTTPS on Vercel
- Server CORS is set to allow your production CLIENT_URL
- Make sure CLIENT_URL env var matches your deployed client URL exactly

### Database Connection

- MongoDB should allow connections from any IP (0.0.0.0/0) for serverless functions
- Or whitelist Vercel's IP ranges: https://vercel.com/guides/how-to-allowlist-deployment-ips

### File Uploads

- Cloudinary is properly configured for image uploads
- Temporary files are cleaned up after upload

## Troubleshooting

### "Cannot find module" errors
- Ensure dependencies are in `package.json` (not just `package-lock.json`)
- Run `npm install` locally to regenerate lock file if needed

### CORS errors
- Verify CLIENT_URL environment variable matches your deployed client URL
- Check that it includes the protocol (https://)

### Connection refused errors
- Verify all environment variables are set in Vercel dashboard
- Check MongoDB URI is accessible from Vercel (IP whitelist)
- Ensure SMTP credentials are correct

### Real-time features not working
- Socket.io is falling back to polling (this is normal on Vercel)
- Check browser console for connection messages
- Real-time features work but with 5-second delay

## Local Testing

Before deploying, test with:

```bash
# Terminal 1 - Server
cd server
npm install
npm start

# Terminal 2 - Client
cd client
npm install
npm run dev
```

Then visit `http://localhost:5173`

## Redeployment

After making changes:
1. Commit and push to GitHub
2. Vercel automatically redeploys
3. Monitor deployment in Vercel dashboard

## Getting Help

- Vercel Docs: https://vercel.com/docs
- Express on Vercel: https://vercel.com/docs/functions/serverless-functions/node-js
- Socket.io Issues: Check browser console for specific errors
