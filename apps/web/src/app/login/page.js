// ============================================================
// app/login/page.js — Login Page
// ExamUdaan | OTP-based login via Brevo email or SMS + Google OAuth
// Zero Inline Styles Policy Compliant
// ============================================================

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { apiFetch } from '../../lib/apiClient'
import { trackLogin } from '../../lib/analytics'
import styles from './login.module.css'

export default function LoginPage() {
  const router = useRouter()

  const [tab, setTab] = useState('email')  // 'email' | 'password'
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [redirectTo, setRedirectTo] = useState('/dashboard')

  // Check ?redirect= and ?error= params, and redirect if already logged in
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const r = params.get('redirect')
      const safeRedirect = (r && r.startsWith('/') && !r.startsWith('//')) ? r : '/dashboard'
      setRedirectTo(safeRedirect)

      const errParam = params.get('error')
      if (errParam) {
        const ERROR_MAP = {
          google_denied: 'Google sign-in was cancelled.',
          oauth_not_configured: 'Google sign-in is currently unavailable. Please use Email OTP.',
          token_exchange_failed: 'Google authentication failed. Please try again.',
          profile_fetch_failed: 'Could not read your Google profile. Please try again.',
          server_error: 'Authentication error occurred. Please try again.',
        }
        setError(ERROR_MAP[errParam] || 'Sign-in failed. Please try again.')
      }

      const token = localStorage.getItem('eu_access_token')
      if (token) router.replace(safeRedirect)
    } catch { }
  }, [router])

  const identifier = email
  const channel = 'email'

  // --- Step 1: Send OTP ---
  async function handleSendOtp(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await apiFetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, channel }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Failed to send OTP. Please try again.')
        return
      }

      setOtpSent(true)
      setSuccess(`OTP sent to ${identifier}`)
    } catch {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  // --- Step 2: Verify OTP → Login ---
  async function handleVerifyOtp(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await apiFetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, channel, otp }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Invalid OTP. Please try again.')
        return
      }

      // Store JWT tokens in localStorage for auth persistence
      if (data.data?.access_token) {
        localStorage.setItem('eu_access_token', data.data.access_token)
        localStorage.setItem('eu_refresh_token', data.data.refresh_token || '')
        localStorage.setItem('eu_user', JSON.stringify(data.data.user || {}))
        window.dispatchEvent(new Event('storage'))
      }

      trackLogin({ method: channel })
      setSuccess('Logged in! Redirecting...')
      setTimeout(() => router.push(redirectTo), 800)
    } catch {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  // --- Step: Login with email + password ---
  async function handlePasswordLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await apiFetch('/api/auth/login-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || 'Invalid email or password.')
        return
      }
      if (data.data?.access_token) {
        localStorage.setItem('eu_access_token', data.data.access_token)
        localStorage.setItem('eu_refresh_token', data.data.refresh_token || '')
        localStorage.setItem('eu_user', JSON.stringify(data.data.user || {}))
        window.dispatchEvent(new Event('storage'))
      }
      trackLogin({ method: 'password' })
      setSuccess('Logged in! Redirecting...')
      setTimeout(() => router.push(redirectTo), 800)
    } catch {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  function resetTab(newTab) {
    setTab(newTab)
    setOtpSent(false)
    setOtp('')
    setError('')
    setSuccess('')
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={`login-card ${styles.loginCard}`}>

        {/* ---- Illustration (desktop left) ---- */}
        <div className="login-illustration">
          <div className={styles.illustrationBg} />
          <div className={styles.brandCenter}>
            <div className={styles.brandIconWrap}>
              <span className={`material-symbols-outlined fill ${styles.brandIcon}`}>
                school
              </span>
            </div>
            <h2 className={styles.brandTitle}>
              ExamUdaan.in
            </h2>
            <p className={styles.brandSubtitle}>
              Your gateway to government careers.
            </p>
          </div>

          {/* Feature highlights */}
          <div className={styles.featureList}>
            {[
              { icon: 'notifications_active', text: 'Instant job alerts via WhatsApp' },
              { icon: 'auto_awesome', text: 'AI-powered eligibility matching' },
              { icon: 'bookmark', text: 'Save & track unlimited jobs' },
              { icon: 'trending_up', text: 'Mock test rank & mistake notebook' },
            ].map(({ icon, text }) => (
              <div key={icon} className={styles.featureItem}>
                <span className={`material-symbols-outlined ${styles.featureIcon}`}>
                  {icon}
                </span>
                <span className={styles.featureText}>
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ---- Form Side ---- */}
        <div className="login-form-side">
          {/* Mobile logo */}
          <div className={styles.mobileLogo} id="mobile-logo">
            <h1 className={styles.mobileLogoTitle}>ExamUdaan.in</h1>
          </div>

          <div className={styles.headerTextGroup}>
            <h2 className={styles.welcomeTitle}>Welcome Back</h2>
            <p className={styles.welcomeSubtitle}>
              Sign in to access your test scores, mistake notebook &amp; job alerts.
            </p>
          </div>

          {/* Error / Success banners */}
          {error && (
            <div className={styles.errorBanner}>
              {error}
            </div>
          )}
          {success && (
            <div className={styles.successBanner}>
              {success}
            </div>
          )}

          {/* Tabs */}
          <div className="tab-bar">
            <button
              className={`tab-btn${tab === 'email' ? ' active' : ''}`}
              onClick={() => resetTab('email')}
              id="tab-email-btn"
            >
              <span className={`material-symbols-outlined ${styles.tabIcon}`}>
                mail
              </span>
              Email (OTP)
            </button>
            <button
              className={`tab-btn${tab === 'password' ? ' active' : ''}`}
              onClick={() => resetTab('password')}
              id="tab-password-btn"
            >
              <span className={`material-symbols-outlined ${styles.tabIcon}`}>
                lock
              </span>
              Password
            </button>
          </div>

          {/* OTP Form (Email tab) */}
          {tab !== 'password' && (
            <form
              className={styles.authForm}
              onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
            >
              {/* Email input */}
              {!otpSent && (
                <div className="input-group">
                  <label className="input-label" htmlFor="email-input">Email Address</label>
                  <input
                    id="email-input"
                    className="form-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              )}

              {/* OTP input — shown after sending */}
              {otpSent && (
                <div className="input-group">
                  <label className="input-label" htmlFor="otp-input">
                    Enter OTP sent to {email}
                  </label>
                  <input
                    id="otp-input"
                    className={`form-input ${styles.otpInput}`}
                    type="text"
                    placeholder="6-digit OTP"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    maxLength={6}
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => { setOtpSent(false); setOtp(''); setError('') }}
                    className={styles.btnChangeEmail}
                  >
                    Change email
                  </button>
                </div>
              )}

              <button
                type="submit"
                className={`btn-primary btn-primary-lg ${loading ? styles.submitBtnLoading : styles.submitBtnFull}`}
                disabled={loading}
                id="login-submit-btn"
                aria-label={otpSent ? 'Verify & Login' : 'Send OTP'}
              >
                {loading ? (
                  <>Loading...</>
                ) : otpSent ? (
                  <>
                    <span>Verify & Login</span>
                    <span className="material-symbols-outlined" aria-hidden="true">lock_open</span>
                  </>
                ) : (
                  <>
                    <span>Send OTP</span>
                    <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Password Login Form */}
          {tab === 'password' && (
            <form className={styles.authForm} onSubmit={handlePasswordLogin}>
              <div className="input-group">
                <label className="input-label" htmlFor="pw-email-input">Email Address</label>
                <input
                  id="pw-email-input"
                  className="form-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label" htmlFor="pw-password-input">Password</label>
                <input
                  id="pw-password-input"
                  className="form-input"
                  type="password"
                  placeholder="Your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className={`btn-primary btn-primary-lg ${loading ? styles.submitBtnLoading : styles.submitBtnFull}`}
                disabled={loading}
                id="login-password-submit-btn"
              >
                {loading ? <>Loading...</> : <>Sign In <span className="material-symbols-outlined">lock_open</span></>}
              </button>
              <p className={styles.helperText}>
                Don&apos;t have a password yet? Use <button type="button" onClick={() => resetTab('email')} className={styles.textBtnLink}>OTP login</button> then set one in Dashboard → Security.
              </p>
            </form>
          )}

          {/* Divider */}
          <div className="divider">
            <span className="divider-text">OR CONTINUE WITH</span>
          </div>

          {/* Google Sign-In — redirects to Google OAuth flow */}
          <a
            href="/api/auth/google"
            className={`social-btn ${styles.googleBtn}`}
            id="google-login-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </a>

          {/* Sign up link */}
          <p className={styles.signUpPrompt}>
            Don&apos;t have an account?{' '}
            <Link href="/register" className={styles.signUpLink}>
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
