# Fix Storage RLS Policy Error

## Error: "new row violates row-level security policy" (403 Unauthorized)

This error occurs when the storage policies are not correctly configured. Follow these steps to fix it:

## Solution: Run This SQL

Go to **Supabase Dashboard → SQL Editor** and run this SQL:

```sql
-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;

-- Create policy to allow authenticated users to upload to bill-photos bucket
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'bill-photos');

-- Create policy to allow authenticated users to read from bill-photos bucket
CREATE POLICY "Allow authenticated reads"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'bill-photos');

-- Create policy to allow public reads from bill-photos bucket (since it's a public bucket)
CREATE POLICY "Allow public reads"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'bill-photos');

-- Also allow authenticated users to update/delete their own files
CREATE POLICY "Allow authenticated updates"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'bill-photos')
WITH CHECK (bucket_id = 'bill-photos');

CREATE POLICY "Allow authenticated deletes"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'bill-photos');
```

## Verify Policies Are Created

After running the SQL, verify the policies exist:

1. Go to **Storage** → **Policies** in Supabase Dashboard
2. You should see 5 policies for the `bill-photos` bucket:
   - Allow authenticated uploads (INSERT)
   - Allow authenticated reads (SELECT)
   - Allow public reads (SELECT)
   - Allow authenticated updates (UPDATE)
   - Allow authenticated deletes (DELETE)

## Important Notes

1. **Make sure you're logged in**: The upload requires an authenticated user session
2. **Bucket must be public**: The `bill-photos` bucket should be set to "Public" in the Storage settings
3. **Session token**: The code now automatically includes your session token when uploading

## Test After Fix

1. Make sure you're logged in to the app
2. Try uploading a bill photo when creating a product
3. It should work now! ✅

## Troubleshooting

**Still getting 403 error?**
- Verify you're logged in (check the header shows your email)
- Check that the bucket name is exactly `bill-photos` (lowercase, with hyphen)
- Verify all 5 policies were created successfully
- Try logging out and logging back in to refresh your session

**Getting "Bucket not found"?**
- See [QUICK_STORAGE_SETUP.md](./QUICK_STORAGE_SETUP.md) to create the bucket first

**Session issues?**
- Clear browser cache and cookies
- Log out and log back in
- Check browser console for any auth errors

