# Supabase Storage Setup

To enable bill photo uploads, you need to create a storage bucket in Supabase.

⚠️ **Quick Setup**: If you're seeing "Bucket not found" error, see [QUICK_STORAGE_SETUP.md](./QUICK_STORAGE_SETUP.md) for step-by-step instructions.

## Steps to Create Storage Bucket

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Navigate to **Storage** in the left sidebar
4. Click **New bucket**
5. Configure the bucket:
   - **Name**: `bill-photos`
   - **Public bucket**: ✅ Check this (so images can be accessed via URL)
   - **File size limit**: 5 MB (or your preference)
   - **Allowed MIME types**: `image/*` (or specific types like `image/jpeg,image/png,image/webp`)

6. Click **Create bucket**

## Set Up Storage Policies

After creating the bucket, you need to set up Row Level Security policies:

1. Go to **Storage** → **Policies** → Select `bill-photos` bucket
2. Click **New Policy**
3. Create policies for:

### Policy 1: Allow authenticated users to upload
- **Policy name**: `Allow authenticated uploads`
- **Allowed operation**: INSERT
- **Policy definition**: 
  ```sql
  (bucket_id = 'bill-photos'::text) AND (auth.role() = 'authenticated'::text)
  ```

### Policy 2: Allow authenticated users to read
- **Policy name**: `Allow authenticated reads`
- **Allowed operation**: SELECT
- **Policy definition**: 
  ```sql
  (bucket_id = 'bill-photos'::text) AND (auth.role() = 'authenticated'::text)
  ```

### Policy 3: Allow public reads (if bucket is public)
- **Policy name**: `Allow public reads`
- **Allowed operation**: SELECT
- **Policy definition**: 
  ```sql
  bucket_id = 'bill-photos'::text
  ```

Alternatively, you can run this SQL in the Supabase SQL Editor:

```sql
-- Allow authenticated users to upload
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'bill-photos');

-- Allow authenticated users to read
CREATE POLICY "Allow authenticated reads"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'bill-photos');

-- Allow public reads (if bucket is public)
CREATE POLICY "Allow public reads"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'bill-photos');
```

## Environment Variables

Make sure your frontend `.env` file includes:

```env
VITE_SUPABASE_URL=https://tigwrlzvaoulldlncxcs.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_API_URL=http://localhost:3001
```

## Testing

After setup, try uploading a bill photo when creating a product. The image should:
1. Upload to Supabase Storage
2. Display in the product list
3. Be visible in the print bill view

