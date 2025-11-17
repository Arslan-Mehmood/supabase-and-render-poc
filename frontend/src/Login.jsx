import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import './index.css'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://tigwrlzvaoulldlncxcs.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [isSignUp, setIsSignUp] = useState(false)
  const [name, setName] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      if (isSignUp) {
        // Sign up
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: name
            },
            emailRedirectTo: window.location.origin
          }
        })

        if (signUpError) throw signUpError

        if (data.user) {
          // Check if email confirmation is required
          if (data.user.email_confirmed_at) {
            // Email already confirmed, auto sign in
            const { error: signInError } = await supabase.auth.signInWithPassword({
              email,
              password
            })
            if (signInError) throw signInError
            onLogin(data.user)
          } else {
            // Email confirmation required
            setSuccess('Account created! Please check your email to verify your account. After verification, you can log in.')
            // Clear form
            setEmail('')
            setPassword('')
            setName('')
            // Switch to login mode after a delay
            setTimeout(() => {
              setIsSignUp(false)
              setSuccess(null)
            }, 5000)
          }
        }
      } else {
        // Sign in
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        })

        if (signInError) {
          // Handle specific error codes
          if (signInError.message.includes('Email not confirmed') || signInError.code === 'email_not_confirmed') {
            setError('Please check your email and click the confirmation link before logging in.')
          } else {
            throw signInError
          }
        } else {
          onLogin(data.user)
        }
      }
    } catch (err) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>📦 Inventory System</h1>
        <h2>{isSignUp ? 'Create Account' : 'Login'}</h2>
        
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <form onSubmit={handleSubmit}>
          {isSignUp && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required={isSignUp}
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Login')}
          </button>
        </form>

        <p style={{ marginTop: '20px', textAlign: 'center' }}>
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setIsSignUp(false); setError(null); }}>
                Login
              </a>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setIsSignUp(true); setError(null); }}>
                Sign Up
              </a>
            </>
          )}
        </p>
      </div>
    </div>
  )
}

export default Login

