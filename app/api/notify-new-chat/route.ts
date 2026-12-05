import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: NextRequest) {
  try {
    const { name, email, message, website } = await request.json()

    if (!process.env.OUTLOOK_EMAIL || !process.env.OUTLOOK_PASSWORD) {
      console.log('Email credentials not configured. OUTLOOK_EMAIL:', !!process.env.OUTLOOK_EMAIL, 'OUTLOOK_PASSWORD:', !!process.env.OUTLOOK_PASSWORD)
      return NextResponse.json({ success: true })
    }

    console.log('Sending notification email with credentials:', {
      from: process.env.OUTLOOK_EMAIL,
      hasPassword: !!process.env.OUTLOOK_PASSWORD
    })

    const transporter = nodemailer.createTransport({
      service: 'outlook',
      auth: {
        user: process.env.OUTLOOK_EMAIL,
        pass: process.env.OUTLOOK_PASSWORD,
      },
    })

    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.OUTLOOK_EMAIL || 'admin@yourdomain.com'
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'

    const htmlContent = `
      <h2>New Chat Started</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <hr>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
      <hr>
      <p>
        <a href="${siteUrl}/livechatcontrol" style="background: var(--brand-primary, #4F46E5); color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Reply in Dashboard
        </a>
      </p>
    `

    await transporter.sendMail({
      from: process.env.OUTLOOK_EMAIL,
      to: adminEmail,
      subject: `New Chat from ${name}`,
      html: htmlContent,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Notification email error:', error)
    return NextResponse.json({ success: true })
  }
}
