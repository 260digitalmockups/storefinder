import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: NextRequest) {
  try {
    const { customerEmail, customerName, messages } = await request.json()

    console.log('Send transcript request:', { customerEmail, customerName, messageCount: messages.length })

    if (!process.env.OUTLOOK_EMAIL || !process.env.OUTLOOK_PASSWORD) {
      console.error('Missing credentials. OUTLOOK_EMAIL:', !!process.env.OUTLOOK_EMAIL, 'OUTLOOK_PASSWORD:', !!process.env.OUTLOOK_PASSWORD)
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

    const messagesList = messages
      .map((msg: any) => {
        const time = new Date(msg.timestamp).toLocaleString()
        return `[${time}] ${msg.name}: ${msg.message}`
      })
      .join('\n')

    const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Support'

    const htmlContent = `
      <h2>Chat Transcript with ${siteName}</h2>
      <p><strong>Name:</strong> ${customerName}</p>
      <hr>
      <pre style="background: #f5f5f5; padding: 15px; border-radius: 5px; overflow-x: auto;">
${messagesList}
      </pre>
      <hr>
      <p>Thank you for chatting with us!</p>
    `

    const mailResult = await transporter.sendMail({
      from: process.env.OUTLOOK_EMAIL,
      to: customerEmail,
      subject: `Chat Transcript - ${siteName}`,
      html: htmlContent,
    })

    console.log('Email sent successfully:', { to: customerEmail, messageId: mailResult.messageId })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Email error:', error instanceof Error ? error.message : error)
    console.error('Full error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send email' },
      { status: 500 }
    )
  }
}
