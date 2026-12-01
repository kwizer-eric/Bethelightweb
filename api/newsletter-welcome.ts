import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  getFromAddress,
  getResendClient,
  isValidEmail,
} from './_lib/resend'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const email = String(req.body?.email ?? '').trim().toLowerCase()
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Valid email is required' })
  }

  const resend = getResendClient()
  if (!resend) {
    return res.status(503).json({ error: 'Email is not configured' })
  }

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: email,
    subject: 'Welcome to Kubwabo Foundation',
    html: `
      <div style="font-family: Georgia, serif; color: #131313; line-height: 1.6; max-width: 560px;">
        <h1 style="font-size: 22px; margin-bottom: 12px;">Thank you for joining us</h1>
        <p>You're on the Kubwabo Foundation newsletter. We'll share stories of children and families we walk with in Rwanda, and ways you can stand with them.</p>
        <p style="margin-top: 24px;">Kubwabo means <em>For Them</em>.</p>
        <p style="color: #555; font-size: 14px; margin-top: 32px;">Kubwabo Foundation · Musanze, Rwanda<br/>
        <a href="https://kubwabofoundation.org" style="color: #1147FF;">kubwabofoundation.org</a></p>
      </div>
    `,
    text: `Thank you for joining the Kubwabo Foundation newsletter. We'll share stories from Rwanda and ways to stand with children and families. Kubwabo means For Them. https://kubwabofoundation.org`,
  })

  if (error) {
    return res.status(502).json({ error: error.message })
  }

  return res.status(200).json({ ok: true })
}
