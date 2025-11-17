# Render Deployment Guide

Complete guide for deploying the Inventory Management System to Render.

## Prerequisites

1. **Render Account**: Sign up at [render.com](https://render.com)
2. **Git Repository**: Push your code to GitHub, GitLab, or Bitbucket
3. **Supabase Project**: Already set up (we're using it)

## Deployment Methods

### Method 1: Using render.yaml (Recommended - Infrastructure as Code)

This is the easiest method as it automatically configures both services.

#### Steps:

1. **Push code to Git**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Create Blueprint in Render**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click **"New +"** → **"Blueprint"**
   - Connect your Git repository
   - Render will automatically detect `render.yaml`
   - Click **"Apply"**

3. **Configure Environment Variables**
   After the blueprint is created, you'll need to set environment variables:
   
   **For Backend Service (`inventory-backend`):**
   - `SUPABASE_URL` = `https://tigwrlzvaoulldlncxcs.supabase.co`
   - `SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ`
   - `NODE_ENV` = `production` (already set in render.yaml)
   
   **For Frontend Service (`inventory-frontend`):**
   - `VITE_API_URL` = `https://inventory-backend.onrender.com` (use your actual backend URL)
   - `VITE_SUPABASE_URL` = `https://tigwrlzvaoulldlncxcs.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ`

4. **Wait for Deployment**
   - Backend will deploy first (takes ~5-10 minutes)
   - Frontend will deploy after (takes ~3-5 minutes)
   - Both services will be available at their respective URLs

### Method 2: Manual Deployment

#### Step 1: Deploy Backend

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **"New +"** → **"Web Service"**
3. Connect your Git repository
4. Configure:
   - **Name**: `inventory-backend`
   - **Environment**: `Node`
   - **Region**: `Oregon` (or closest to you)
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: Leave empty (or `backend` if you want)
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: `Free` (or choose a paid plan)

5. **Add Environment Variables**:
   - `NODE_ENV` = `production`
   - `SUPABASE_URL` = `https://tigwrlzvaoulldlncxcs.supabase.co`
   - `SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ`
   - (Optional) `SUPABASE_SERVICE_ROLE_KEY` = Your service role key for better security

6. Click **"Create Web Service"**
7. Wait for deployment (5-10 minutes)
8. **Note the URL**: `https://inventory-backend.onrender.com` (or similar)

#### Step 2: Deploy Frontend

1. In Render Dashboard, click **"New +"** → **"Static Site"**
2. Connect your Git repository
3. Configure:
   - **Name**: `inventory-frontend`
   - **Branch**: `main`
   - **Root Directory**: Leave empty
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Publish Directory**: `frontend/dist`

4. **Add Environment Variables**:
   - `VITE_API_URL` = `https://inventory-backend.onrender.com` (use the URL from Step 1)
   - `VITE_SUPABASE_URL` = `https://tigwrlzvaoulldlncxcs.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ`

5. Click **"Create Static Site"**
6. Wait for deployment (3-5 minutes)
7. Your app will be live at the provided URL!

## Post-Deployment Checklist

- [ ] Backend is accessible at `/health` endpoint
- [ ] Frontend loads correctly
- [ ] Can log in/sign up
- [ ] Can create products
- [ ] Can upload bill photos
- [ ] Can view and print bills

## Important Notes

### Free Tier Limitations

- **Backend**: Spins down after 15 minutes of inactivity (first request after spin-down takes ~30 seconds)
- **Frontend**: Always available (static sites don't spin down)
- **Build Time**: Limited build minutes per month

### SSL Certificates

- Render automatically provides SSL certificates
- All URLs are HTTPS by default

### Environment Variables

- **Never commit** `.env` files to Git
- All sensitive keys are set in Render dashboard
- `render.yaml` uses `sync: false` to prevent overwriting manual values

### CORS Configuration

The backend already has CORS enabled for all origins. For production, you might want to restrict it:

```javascript
// In backend/server.js
app.use(cors({
  origin: ['https://your-frontend-url.onrender.com'],
  credentials: true
}));
```

## Troubleshooting

### Backend won't start
- Check build logs in Render dashboard
- Verify all environment variables are set
- Check that `package.json` has correct start script

### Frontend can't connect to backend
- Verify `VITE_API_URL` points to correct backend URL
- Check backend is running (visit `/health` endpoint)
- Ensure CORS is configured correctly

### Build fails
- Check Node.js version (Render uses Node 18+ by default)
- Verify all dependencies are in `package.json`
- Check build logs for specific errors

### Environment variables not working
- Rebuild the service after adding variables
- For frontend, variables must start with `VITE_`
- Check variable names match exactly (case-sensitive)

## Updating Deployment

### Automatic Updates
- Render automatically deploys on every push to the connected branch
- You can disable auto-deploy in service settings

### Manual Deploy
- Go to service → **"Manual Deploy"** → **"Deploy latest commit"**

## Monitoring

- **Logs**: View real-time logs in Render dashboard
- **Metrics**: Monitor CPU, memory, and request metrics
- **Alerts**: Set up email alerts for service failures

## Support

- Render Docs: https://render.com/docs
- Render Status: https://status.render.com
- Render Community: https://community.render.com

