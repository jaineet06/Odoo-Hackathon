/**
 * Transactional email via Brevo SMTP relay (nodemailer).
 * Drop-in replacement — same sendEmail(to, subject, htmlContent) API.
 */
import nodemailer from 'nodemailer'

// Build the transporter once at module load
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false, // STARTTLS on port 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

const FROM = `"${process.env.SMTP_FROM_NAME || 'Traveloop'}" <${process.env.SMTP_FROM_EMAIL || 'noreply@traveloop.app'}>`

export async function sendEmail(to, subject, htmlContent) {
  if (!to || !subject || !htmlContent) return

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('[email] SMTP credentials not set — skipping send')
    return
  }

  try {
    const info = await transporter.sendMail({
      from: FROM,
      to,
      subject,
      html: htmlContent,
    })
    console.log(`[email] Sent to ${to} — messageId: ${info.messageId}`)
  } catch (err) {
    console.error('[email] SMTP send failed:', err?.message || err)
  }
}
