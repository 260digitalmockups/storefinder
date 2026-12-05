import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: NextRequest) {
  try {
    const { fileBase64, fileName, fileSize, senderName, senderEmail, sessionId, isAdmin } = await request.json()

    if (!process.env.OUTLOOK_EMAIL || !process.env.OUTLOOK_PASSWORD) {
      return NextResponse.json(
        { error: 'Email credentials not configured' },
        { status: 500 }
      )
    }

    const transporter = nodemailer.createTransport({
      service: 'outlook',
      auth: {
        user: process.env.OUTLOOK_EMAIL,
        pass: process.env.OUTLOOK_PASSWORD,
      },
    })

    const buffer = Buffer.from(fileBase64, 'base64')
    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.OUTLOOK_EMAIL || 'admin@yourdomain.com'
    const recipientEmail = isAdmin ? senderEmail : adminEmail
    const recipientName = isAdmin ? senderName : 'Support'

    const htmlContent = `
      <h2>Chat File Received</h2>
      <p><strong>From:</strong> ${senderName} (${senderEmail})</p>
      <p><strong>File:</strong> ${fileName}</p>
      <p><strong>Size:</strong> ${(fileSize / 1024).toFixed(2)} KB</p>
      <p>The file is attached to this email.</p>
    `

    const mailResult = await transporter.sendMail({
      from: process.env.OUTLOOK_EMAIL,
      to: recipientEmail,
      subject: `Chat File: ${fileName}`,
      html: htmlContent,
      attachments: [
        {
          filename: fileName,
          content: buffer,
        },
      ],
    })

    console.log('File email sent successfully:', { to: recipientEmail, fileName, messageId: mailResult.messageId })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('File email error:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send file' },
      { status: 500 }
    )
  }
}
