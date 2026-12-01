import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  getFromAddress,
  getNotifyEmail,
  getResendClient,
  isValidEmail,
} from './_lib/resend'

type DonationBody = {
  amount?: number
  currency?: string
  frequency?: string
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  purpose?: string
  childName?: string
  country?: string
  message?: string
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = (req.body ?? {}) as DonationBody
  const donorEmail = String(body.email ?? '').trim().toLowerCase()
  const firstName = String(body.firstName ?? '').trim()
  const lastName = String(body.lastName ?? '').trim()
  const amount = Number(body.amount)
  const currency = String(body.currency ?? 'USD').trim() || 'USD'
  const purpose = String(body.purpose ?? 'General fund').trim()

  if (!isValidEmail(donorEmail) || !firstName || !Number.isFinite(amount) || amount < 1) {
    return res.status(400).json({ error: 'Missing or invalid donation details' })
  }

  const resend = getResendClient()
  if (!resend) {
    return res.status(503).json({ error: 'Email is not configured' })
  }

  const amountLabel = `${currency} ${amount.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`
  const donorName = `${firstName} ${lastName}`.trim()
  const from = getFromAddress()
  const notifyTo = getNotifyEmail()
  const childLine = body.childName ? `Child: ${body.childName}` : null
  const phoneLine = body.phone ? `Phone: ${body.phone}` : null
  const countryLine = body.country ? `Country: ${body.country}` : null
  const noteLine = body.message ? `Note: ${body.message}` : null

  const teamText = [
    `New donation intent from ${donorName}`,
    `Email: ${donorEmail}`,
    phoneLine,
    `Amount: ${amountLabel}`,
    `Frequency: ${body.frequency ?? 'one-time'}`,
    `Program: ${purpose}`,
    childLine,
    countryLine,
    noteLine,
  ]
    .filter(Boolean)
    .join('\n')

  const donorHtml = `
    <div style="font-family: Georgia, serif; color: #131313; line-height: 1.6; max-width: 560px;">
      <h1 style="font-size: 22px; margin-bottom: 12px;">Thank you, ${firstName}</h1>
      <p>We received your gift details for <strong>${amountLabel}</strong> toward <strong>${purpose}</strong>.</p>
      <p>Please complete your transfer using the payment instructions on the site. Include your name in the transfer reference${
        body.childName ? ` and the child's name (${body.childName})` : ''
      }.</p>
      <p>We'll confirm by email when your transfer is matched.</p>
      <p style="margin-top: 24px;">With gratitude,<br/>Kubwabo Foundation</p>
      <p style="color: #555; font-size: 14px; margin-top: 32px;">Questions? Reply to this email or write
        <a href="mailto:kubwabofoundation@gmail.com" style="color: #1147FF;">kubwabofoundation@gmail.com</a></p>
    </div>
  `

  const [teamResult, donorResult] = await Promise.all([
    resend.emails.send({
      from,
      to: notifyTo,
      replyTo: donorEmail,
      subject: `Donation intent: ${amountLabel} from ${donorName}`,
      text: teamText,
    }),
    resend.emails.send({
      from,
      to: donorEmail,
      replyTo: notifyTo,
      subject: 'Thank you — next steps for your Kubwabo gift',
      html: donorHtml,
      text: `Thank you, ${firstName}. We received your gift details for ${amountLabel} toward ${purpose}. Please complete your transfer using the payment instructions on the site. We'll confirm by email when your transfer is matched. Questions: kubwabofoundation@gmail.com`,
    }),
  ])

  if (teamResult.error || donorResult.error) {
    return res.status(502).json({
      error: teamResult.error?.message || donorResult.error?.message || 'Failed to send email',
    })
  }

  return res.status(200).json({ ok: true })
}
