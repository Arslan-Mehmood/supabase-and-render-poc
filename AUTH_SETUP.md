# Authentication Setup Guide

## Disable Email Confirmation (For Development)

By default, Supabase requires users to confirm their email address before they can log in. For development purposes, you can disable this requirement.

### Steps to Disable Email Confirmation:

1. **Go to Supabase Dashboard**
   - Navigate to https://supabase.com/dashboard
   - Select your project

2. **Navigate to Authentication Settings**
   - Click on **Authentication** in the left sidebar
   - Click on **Providers** (or go to **Settings** → **Auth**)

3. **Disable Email Confirmation**
   - Scroll down to **Email Auth** section
   - Find **"Confirm email"** toggle
   - **Turn OFF** the "Confirm email" option
   - Click **Save**

4. **Alternative: Using SQL Editor**
   You can also run this SQL in the SQL Editor:
   ```sql
   -- Disable email confirmation requirement
   UPDATE auth.config 
   SET enable_signup = true,
       enable_confirmations = false;
   ```

### For Production:

⚠️ **Important**: Keep email confirmation enabled in production for security. Only disable it for development/testing.

### Testing After Disabling:

1. Try signing up with a new account
2. You should be able to log in immediately without email verification
3. The signup process will automatically log you in

## Email Confirmation Flow (Production)

If you keep email confirmation enabled:

1. User signs up → Account created
2. User receives confirmation email
3. User clicks link in email → Email confirmed
4. User can now log in

The Login component will show appropriate messages:
- After signup: "Account created! Please check your email to verify your account."
- If trying to login before confirmation: "Please check your email and click the confirmation link before logging in."

## Troubleshooting

### "Email not confirmed" error persists:
- Check that email confirmation is actually disabled in Supabase dashboard
- Clear browser cache and try again
- Check Supabase logs for any errors

### Emails not being sent:
- Check Supabase project settings for email configuration
- Verify SMTP settings if using custom email provider
- Check spam folder

### Development Email Testing:
- Supabase provides a local email testing tool
- Check the Supabase dashboard → Authentication → Users → Email Templates
- For local development, you can use the Supabase CLI to view emails

