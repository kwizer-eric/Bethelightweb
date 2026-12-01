import { Resend } from 'resend'

export function getResendClient() {
  // Prefer standard name; fall back to existing Vercel secret `kubwabo_resend`
  const apiKey =
    process.env.RESEND_API_KEY?.trim() || process.env.kubwabo_resend?.trim()
  if (!apiKey) return null
  return new Resend(apiKey)
}

/** Verified sender. Use onboarding@resend.dev only while testing. */
export function getFromAddress() {
  return (
    process.env.RESEND_FROM_EMAIL?.trim() ||
    'Kubwabo Foundation <onboarding@resend.dev>'
  )
}

export function getNotifyEmail() {
  return (
    process.env.DONATION_NOTIFY_EMAIL?.trim() ||
    process.env.RESEND_NOTIFY_EMAIL?.trim() ||
    'kubwabofoundation@gmail.com'
  )
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}
