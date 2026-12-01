/** Fire-and-forget helpers for Resend-backed Vercel API routes. Failures never block the UI. */

export async function sendNewsletterWelcome(email: string): Promise<void> {
  try {
    await fetch('/api/newsletter-welcome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
  } catch {
    // Welcome email is best-effort; subscription already saved.
  }
}

export async function sendDonationNotify(payload: {
  amount: number
  currency?: string
  frequency?: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  purpose?: string
  childName?: string
  country?: string
  message?: string
}): Promise<void> {
  try {
    await fetch('/api/donation-notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    // Confirmation email is best-effort; payment flow continues.
  }
}
