# Inventory Management System

A full-stack inventory management system built with React, Node.js, Express, and Supabase (PostgreSQL). Deployable to Render.

## Features

- ✅ **User Authentication** - Login/Signup with Supabase Auth
- ✅ Full CRUD operations for products
- ✅ **Bill Photo Upload** - Upload and store bill photos with products
- ✅ **Print Bill** - Print product bills with bill photos
- ✅ Beautiful, modern UI with responsive design
- ✅ Real-time inventory tracking
- ✅ Product categories and SKU management
- ✅ Quantity badges (low stock warnings)
- ✅ Price formatting
- ✅ Form validation

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Render

## Project Structure

```
.
├── backend/          # Node.js Express API
│   ├── server.js    # Express server and routes
│   └── package.json
├── frontend/         # React application
│   ├── src/
│   │   ├── App.jsx  # Main React component
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── render.yaml       # Render deployment configuration
└── README.md
```

## Local Development Setup

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project
- npm or yarn

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd supabase-and-render-poc
```

### 2. Set Up Supabase

The database schema has already been created. Your Supabase credentials are:

- **Project URL**: `https://tigwrlzvaoulldlncxcs.supabase.co`
- **Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ`

The `products` table has been created with the following schema:
- `id` (UUID, primary key)
- `name` (VARCHAR, required)
- `description` (TEXT)
- `quantity` (INTEGER, default 0)
- `price` (DECIMAL, required)
- `sku` (VARCHAR, unique)
- `category` (VARCHAR)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 3. Set Up Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=3001
SUPABASE_URL=https://tigwrlzvaoulldlncxcs.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ
```

Start the backend server:

```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:3001`

### 4. Set Up Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:3001
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get a single product
- `POST /api/products` - Create a new product
- `PUT /api/products/:id` - Update a product
- `DELETE /api/products/:id` - Delete a product
- `GET /health` - Health check endpoint

## Deployment to Render

📖 **Detailed Guide**: See [RENDER_DEPLOYMENT.md](./RENDER_DEPLOYMENT.md) for complete step-by-step instructions.

### Quick Deploy (Using render.yaml)

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Click "New +" → "Blueprint"
4. Connect your repository
5. Render will auto-detect `render.yaml` and create both services
6. Set environment variables (see RENDER_DEPLOYMENT.md)
7. Done! 🎉

### Manual Deployment Steps

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Web Service"
3. Connect your repository
4. Configure the service:
   - **Name**: `inventory-backend`
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: Free (or choose a paid plan)

5. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `PORT` = `3001` (Render will override this, but good to have)
   - `SUPABASE_URL` = `https://tigwrlzvaoulldlncxcs.supabase.co`
   - `SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ`

6. Click "Create Web Service"

### Step 2: Deploy Frontend

1. In Render Dashboard, click "New +" → "Static Site"
2. Connect your repository
3. Configure the service:
   - **Name**: `inventory-frontend`
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Publish Directory**: `frontend/dist`

4. Add Environment Variable:
   - `VITE_API_URL` = `https://your-backend-service.onrender.com` (use the URL from Step 1)

5. Click "Create Static Site"

### Alternative: Using render.yaml (Infrastructure as Code)

You can also use the provided `render.yaml` file for automated deployment:

1. Push your code to a Git repository
2. In Render Dashboard, go to "New +" → "Blueprint"
3. Connect your repository
4. Render will automatically detect `render.yaml` and create both services

**Note**: You'll still need to manually add the environment variables in the Render dashboard for each service.

## Environment Variables Summary

### Backend (.env)
```
PORT=3001
SUPABASE_URL=https://tigwrlzvaoulldlncxcs.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3001  # For local dev
VITE_SUPABASE_URL=https://tigwrlzvaoulldlncxcs.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ
# For production, use your Render backend URL for VITE_API_URL
```

## Setting Up Bill Photo Storage

To enable bill photo uploads, you need to set up a Supabase Storage bucket. 

**⚠️ Getting "Bucket not found" error?** See [QUICK_STORAGE_SETUP.md](./QUICK_STORAGE_SETUP.md) for step-by-step instructions.

Quick setup:
1. Go to Supabase Dashboard → Storage
2. Create a new bucket named `bill-photos` (exactly this name)
3. Make it **public** ✅
4. Set up storage policies (see STORAGE_SETUP.md or QUICK_STORAGE_SETUP.md)

## Troubleshooting

### Backend Issues

- **Connection Error**: Verify your Supabase URL and Anon Key are correct
- **CORS Errors**: The backend has CORS enabled for all origins. For production, consider restricting this.

### Frontend Issues

- **API Connection Failed**: Check that `VITE_API_URL` points to the correct backend URL
- **Build Errors**: Ensure all dependencies are installed with `npm install`

### Database Issues

- **RLS Policy Errors**: The current setup allows all operations. For production, consider implementing proper Row Level Security policies in Supabase.

### Authentication Issues

- **"Email not confirmed" error**: For development, disable email confirmation in Supabase Dashboard → Authentication → Settings. See [AUTH_SETUP.md](./AUTH_SETUP.md) for detailed instructions
- **Login not working**: Make sure email verification is disabled in Supabase Auth settings for development, or verify your email after signup
- **Storage upload fails**: Ensure the `bill-photos` bucket is created and policies are set up (see STORAGE_SETUP.md)

### Image Upload Issues

- **Upload fails**: Check that the storage bucket exists and has proper policies
- **Image not displaying**: Verify the bucket is public or the user has read permissions

## Security Notes

⚠️ **Important**: The current setup uses the Supabase Anon Key which is safe for client-side use, but the RLS policies are set to allow all operations. For production:

1. Implement proper RLS policies in Supabase
2. Consider using the Service Role key for backend operations (keep it secret!)
3. Add authentication/authorization
4. Validate and sanitize all inputs

## License

MIT

