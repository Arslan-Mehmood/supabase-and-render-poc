# Quick Storage Bucket Setup

## ⚠️ Error: "Bucket not found"

You're seeing this error because the `bill-photos` storage bucket hasn't been created yet. Follow these steps:

## Step-by-Step Instructions

### 1. Go to Supabase Dashboard
- Open: https://supabase.com/dashboard
- Select your project: `tigwrlzvaoulldlncxcs`

### 2. Navigate to Storage
- Click **Storage** in the left sidebar
- You should see an empty storage section or existing buckets

### 3. Create New Bucket
- Click the **"New bucket"** button (usually top right)
- Fill in the form:
  - **Name**: `bill-photos` (exactly this name, lowercase with hyphen)
  - **Public bucket**: ✅ **Check this box** (important!)
  - **File size limit**: `5` MB (or leave default)
  - **Allowed MIME types**: `image/*` (or leave empty for all images)

### 4. Click "Create bucket"

### 5. Set Up Storage Policies (Important!)

After creating the bucket, you need to allow users to upload and read files:

#### Option A: Via Dashboard (Easier)
1. Click on the `bill-photos` bucket you just created
2. Go to the **Policies** tab
3. Click **New Policy**
4. Create these 3 policies:

**Policy 1: Allow Uploads**
- Policy name: `Allow authenticated uploads`
- Allowed operation: `INSERT`
- Policy definition: `bucket_id = 'bill-photos' AND auth.role() = 'authenticated'`

**Policy 2: Allow Reads (Authenticated)**
- Policy name: `Allow authenticated reads`
- Allowed operation: `SELECT`
- Policy definition: `bucket_id = 'bill-photos' AND auth.role() = 'authenticated'`

**Policy 3: Allow Public Reads**
- Policy name: `Allow public reads`
- Allowed operation: `SELECT`
- Policy definition: `bucket_id = 'bill-photos'`

#### Option B: Via SQL Editor (Faster)
1. Go to **SQL Editor** in Supabase Dashboard
2. Run this SQL:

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

-- Allow public reads (since bucket is public)
CREATE POLICY "Allow public reads"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'bill-photos');
```

### 6. Test It!
1. Go back to your app
2. Try creating a product with a bill photo
3. It should work now! ✅

## Verification

To verify the bucket was created correctly:
1. Go to Storage → `bill-photos` bucket
2. You should see it listed
3. The bucket should show as "Public"

## Troubleshooting

**Still getting "Bucket not found"?**
- Make sure the bucket name is exactly `bill-photos` (lowercase, with hyphen)
- Refresh your browser
- Check that you're in the correct Supabase project

**Upload fails with permission error?**
- Make sure you created all 3 policies above
- Verify the bucket is set to "Public"
- Check that you're logged in to the app

**Images not displaying?**
- Ensure the "Allow public reads" policy is created
- Verify the bucket is public
- Check browser console for errors

## Need More Help?

See [STORAGE_SETUP.md](./STORAGE_SETUP.md) for more detailed information.

